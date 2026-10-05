import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Bookmark, BookOpen, Heart, Radio, Compass, History, 
    Trash2, Search, Copy, Sparkles, Check, ChevronRight, ExternalLink
} from 'lucide-react';
import { toArabicNumerals } from '../../translations';

interface BookmarkItem {
    id: string;
    type: 'quran' | 'prophet' | 'history' | 'hadith' | 'radio' | 'istikhara';
    title: string;
    subtitle?: string;
    text?: string;
    date?: string;
    rawPayload?: any;
}

const TYPE_METADATA = {
    quran: { label: 'آيات القرآن', icon: BookOpen, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
    prophet: { label: 'قصص الأنبياء', icon: Heart, color: 'text-teal-400 bg-teal-500/10 border-teal-500/20' },
    history: { label: 'التاريخ الإسلامي', icon: History, color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' },
    hadith: { label: 'الأحاديث الشريفة', icon: Sparkles, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
    radio: { label: 'الإذاعات المفضلة', icon: Radio, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
    istikhara: { label: 'سجل الاستخارة', icon: Compass, color: 'text-pink-400 bg-pink-500/10 border-pink-500/20' }
};

export const SavedBookmarksSection: React.FC<{ searchQuery?: string }> = ({ searchQuery = '' }) => {
    const [selectedType, setSelectedType] = useState<string>('all');
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(null), 3000);
    };

    // Load and aggregate all bookmarks from localStorage
    const allBookmarks = useMemo(() => {
        const items: BookmarkItem[] = [];

        // 1. Quran Bookmarks
        try {
            const qData = JSON.parse(localStorage.getItem('quranUserData_v4') || localStorage.getItem('quranUserData_v3') || '{}');
            if (qData?.bookmarks && Array.isArray(qData.bookmarks)) {
                qData.bookmarks.forEach((b: any, idx: number) => {
                    items.push({
                        id: `quran-${b.surah}-${b.ayah}-${idx}`,
                        type: 'quran',
                        title: `سورة ${b.surahName || b.surah} - الآية ${toArabicNumerals(b.ayah)}`,
                        subtitle: b.text ? `«${b.text.slice(0, 60)}...»` : 'آية محفوظة من المصحف الشريف',
                        text: b.text,
                        rawPayload: b
                    });
                });
            }
        } catch (e) {
            console.error("Error reading quran bookmarks:", e);
        }

        // 2. Prophets Bookmarks
        try {
            const pData = JSON.parse(localStorage.getItem('prophets_bookmarks_v1') || '[]');
            if (Array.isArray(pData)) {
                pData.forEach((pId: string) => {
                    items.push({
                        id: `prophet-${pId}`,
                        type: 'prophet',
                        title: `قصة النبي / الرسول (${pId})`,
                        subtitle: 'محفوظة من قسم قصص الأنبياء والعبر',
                        rawPayload: pId
                    });
                });
            }
        } catch (e) {
            console.error("Error reading prophet bookmarks:", e);
        }

        // 3. Islamic History Bookmarks
        try {
            const hData = JSON.parse(localStorage.getItem('saved_history_nodes_v1') || '[]');
            if (Array.isArray(hData)) {
                hData.forEach((hId: string) => {
                    items.push({
                        id: `history-${hId}`,
                        type: 'history',
                        title: `حدث أو شخصية تاريخية (${hId})`,
                        subtitle: 'محفوظة من سجلات التاريخ والحضارة الإسلامية',
                        rawPayload: hId
                    });
                });
            }
        } catch (e) {
            console.error("Error reading history bookmarks:", e);
        }

        // 4. Hadith Bookmarks
        try {
            const hdData = JSON.parse(localStorage.getItem('ajar_hadiths_favorites') || '[]');
            if (Array.isArray(hdData)) {
                hdData.forEach((hd: any) => {
                    items.push({
                        id: `hadith-${hd.id}`,
                        type: 'hadith',
                        title: `بحث حديث: «${hd.query}»`,
                        text: hd.text,
                        date: hd.date,
                        rawPayload: hd
                    });
                });
            }
        } catch (e) {
            console.error("Error reading hadith bookmarks:", e);
        }

        // 5. Radio Favorites
        try {
            const rData = JSON.parse(localStorage.getItem('ajar_radio_favorites') || '[]');
            if (Array.isArray(rData)) {
                rData.forEach((rId: number) => {
                    items.push({
                        id: `radio-${rId}`,
                        type: 'radio',
                        title: `إذاعة قرآنية رقم (${toArabicNumerals(rId)})`,
                        subtitle: 'مضافة إلى قائمة الإذاعات المفضلة',
                        rawPayload: rId
                    });
                });
            }
        } catch (e) {
            console.error("Error reading radio bookmarks:", e);
        }

        // 6. Istikhara Logs
        try {
            const istData = JSON.parse(localStorage.getItem('ajar_istikhara_logs') || '[]');
            if (Array.isArray(istData)) {
                istData.forEach((ist: any) => {
                    items.push({
                        id: `istikhara-${ist.id}`,
                        type: 'istikhara',
                        title: `استخارة: ${ist.topic}`,
                        subtitle: `الحالة: ${ist.status === 'facilitated' ? 'تيسرت' : ist.status === 'diverted' ? 'انصرفت' : 'معلقة'}`,
                        date: ist.date,
                        rawPayload: ist
                    });
                });
            }
        } catch (e) {
            console.error("Error reading istikhara bookmarks:", e);
        }

        return items;
    }, [refreshTrigger]);

    const filteredBookmarks = useMemo(() => {
        return allBookmarks.filter(item => {
            const matchesType = selectedType === 'all' || item.type === selectedType;
            const q = searchQuery.trim().toLowerCase();
            const matchesSearch = !q || 
                item.title.toLowerCase().includes(q) || 
                (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
                (item.text && item.text.toLowerCase().includes(q));

            return matchesType && matchesSearch;
        });
    }, [allBookmarks, selectedType, searchQuery]);

    const handleDeleteItem = (item: BookmarkItem) => {
        try {
            if (item.type === 'quran') {
                const qData = JSON.parse(localStorage.getItem('quranUserData_v4') || localStorage.getItem('quranUserData_v3') || '{}');
                if (qData?.bookmarks) {
                    qData.bookmarks = qData.bookmarks.filter((b: any) => b.surah !== item.rawPayload.surah || b.ayah !== item.rawPayload.ayah);
                    localStorage.setItem('quranUserData_v4', JSON.stringify(qData));
                }
            } else if (item.type === 'prophet') {
                const pData = JSON.parse(localStorage.getItem('prophets_bookmarks_v1') || '[]');
                const next = pData.filter((id: string) => id !== item.rawPayload);
                localStorage.setItem('prophets_bookmarks_v1', JSON.stringify(next));
            } else if (item.type === 'history') {
                const hData = JSON.parse(localStorage.getItem('saved_history_nodes_v1') || '[]');
                const next = hData.filter((id: string) => id !== item.rawPayload);
                localStorage.setItem('saved_history_nodes_v1', JSON.stringify(next));
            } else if (item.type === 'hadith') {
                const hdData = JSON.parse(localStorage.getItem('ajar_hadiths_favorites') || '[]');
                const next = hdData.filter((hd: any) => hd.id !== item.rawPayload.id);
                localStorage.setItem('ajar_hadiths_favorites', JSON.stringify(next));
            } else if (item.type === 'radio') {
                const rData = JSON.parse(localStorage.getItem('ajar_radio_favorites') || '[]');
                const next = rData.filter((rId: number) => rId !== item.rawPayload);
                localStorage.setItem('ajar_radio_favorites', JSON.stringify(next));
            } else if (item.type === 'istikhara') {
                const istData = JSON.parse(localStorage.getItem('ajar_istikhara_logs') || '[]');
                const next = istData.filter((ist: any) => ist.id !== item.rawPayload.id);
                localStorage.setItem('ajar_istikhara_logs', JSON.stringify(next));
            }

            setRefreshTrigger(prev => prev + 1);
            showToast("تمت إزالة العنصر من المحفوظات بنجاح");
            if ('vibrate' in navigator) navigator.vibrate(8);
        } catch (e) {
            console.error("Error deleting bookmark:", e);
        }
    };

    const handleCopyItem = (item: BookmarkItem) => {
        let textToCopy = `${item.title}\n${item.subtitle || ''}`;
        if (item.text) {
            const temp = document.createElement('div');
            temp.innerHTML = item.text;
            textToCopy += `\n${temp.innerText || temp.textContent || ''}`;
        }
        textToCopy += '\n\n(تم النسخ من تطبيق آجر)';

        if (navigator.clipboard) {
            navigator.clipboard.writeText(textToCopy);
            showToast("تم نسخ المحفوظ للحافظة بنجاح!");
            if ('vibrate' in navigator) navigator.vibrate(8);
        }
    };

    return (
        <div className="mb-4 relative">
            
            {/* Toast feedback */}
            <AnimatePresence>
                {toastMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mb-3 bg-blue-500/20 border border-blue-500/30 p-2.5 rounded-xl text-center text-xs font-bold text-blue-200"
                    >
                        {toastMessage}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header */}
            <div className="flex items-center justify-between mb-2 px-1">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center">
                        <Bookmark size={17} strokeWidth={2.2} />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-white font-sans">قسم المحفوظات الشامل</h3>
                        <p className="text-xs font-medium text-zinc-400 mt-0.5">جميع العناصر التي قمت بحفظها في أرجاء التطبيق</p>
                    </div>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-sans">
                    {toArabicNumerals(allBookmarks.length)} عنصر
                </span>
            </div>

            {/* Type Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 pt-1 no-scrollbar mb-2">
                <button
                    onClick={() => setSelectedType('all')}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
                        selectedType === 'all' 
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                            : 'bg-[#16181f] border-white/[0.08] text-zinc-400 hover:text-white'
                    }`}
                >
                    الكل ({toArabicNumerals(allBookmarks.length)})
                </button>
                {Object.entries(TYPE_METADATA).map(([tKey, meta]) => {
                    const count = allBookmarks.filter(b => b.type === tKey).length;
                    if (count === 0) return null;
                    const Icon = meta.icon;
                    return (
                        <button
                            key={tKey}
                            onClick={() => setSelectedType(tKey)}
                            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all whitespace-nowrap border flex items-center gap-1.5 ${
                                selectedType === tKey 
                                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                                    : 'bg-[#16181f] border-white/[0.08] text-zinc-400 hover:text-white'
                            }`}
                        >
                            <Icon size={13} />
                            <span>{meta.label}</span>
                            <span className="text-[10px] opacity-70">({toArabicNumerals(count)})</span>
                        </button>
                    );
                })}
            </div>

            {/* Bookmarks List Container */}
            <div className="bg-[#16181f] border border-white/[0.08] rounded-2xl overflow-hidden shadow-xs divide-y divide-white/[0.06]">
                {filteredBookmarks.length === 0 ? (
                    <div className="p-8 text-center space-y-2">
                        <Bookmark size={28} className="text-zinc-600 mx-auto" />
                        <p className="text-xs font-bold text-zinc-400">لا توجد عناصر محفوظة تطابق التحديد</p>
                        <p className="text-[11px] text-zinc-500">استخدم أيقونة الحفظ داخل الشاشات المختلفة لتظهر هنا تلقائياً</p>
                    </div>
                ) : (
                    filteredBookmarks.map((item) => {
                        const meta = TYPE_METADATA[item.type];
                        const Icon = meta.icon;

                        return (
                            <div key={item.id} className="p-3.5 sm:p-4 space-y-2.5 hover:bg-white/[0.02] transition-colors">
                                <div className="flex items-center justify-between">
                                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${meta.color}`}>
                                        <Icon size={12} />
                                        <span>{meta.label}</span>
                                    </span>
                                    <div className="flex items-center gap-2">
                                        {item.date && <span className="text-[10px] text-zinc-500 font-mono">{item.date}</span>}
                                        <button
                                            onClick={() => handleCopyItem(item)}
                                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                                            title="نسخ المحتوى"
                                        >
                                            <Copy size={14} />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteItem(item)}
                                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                                            title="إزالة من المحفوظات"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-xs sm:text-sm font-bold text-white font-sans">{item.title}</h4>
                                    {item.subtitle && (
                                        <p className="text-[11px] text-zinc-400 mt-1 font-sans leading-relaxed">{item.subtitle}</p>
                                    )}
                                </div>

                                {item.text && (
                                    <div 
                                        className="p-3 rounded-xl bg-[#0a0c10] border border-white/[0.06] text-xs text-zinc-300 font-amiri leading-relaxed max-h-32 overflow-y-auto custom-scroll"
                                        dangerouslySetInnerHTML={{ __html: item.text }}
                                    />
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default SavedBookmarksSection;
