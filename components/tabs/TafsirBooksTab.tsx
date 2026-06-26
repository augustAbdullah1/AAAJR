import BackButton from '../ui/BackButton';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Book, Download, Search, ChevronRight, Bookmark, Star, Filter, ArrowDownToLine, Info, FileText, X } from 'lucide-react';
import { FinderSearch } from '../ui/FinderSearch';

interface TafsirBook {
    id: string;
    title: string;
    author: string;
    description: string;
    pdfUrl: string;
    size: string;
    category: 'classic' | 'modern' | 'brief';
    rating: number;
}

const TAFSIR_BOOKS: TafsirBook[] = [
    {
        id: 'al-tabari',
        title: 'جامع البيان (تفسير الطبري)',
        author: 'الإمام الطبري',
        description: 'شيخ المفسرين، التفسير الأهم والأكبر في مدرسة التفسير بالمأثور.',
        pdfUrl: 'https://archive.org/download/TafseerAtTabari/Tafseer_At-Tabari.pdf',
        size: '420 MB',
        category: 'classic',
        rating: 5
    },
    {
        id: 'ibn-kathir',
        title: 'تفسير القرآن العظيم (ابن كثير)',
        author: 'الإمام ابن كثير',
        description: 'من أشهر كتب التفسير بالمأثور، يعتمد على تفسير القرآن بالقرآن وبالسنة.',
        pdfUrl: 'https://archive.org/download/tafsir-ibn-kathir/tafsir-ibn-kathir.pdf', 
        size: '150 MB',
        category: 'classic',
        rating: 5
    },
    {
        id: 'al-qurtubi',
        title: 'الجامع لأحكام القرآن (القرطبي)',
        author: 'الإمام القرطبي',
        description: 'يعتني بالأحكام الفقهية والقراءات واللغة العربية بشكل موسع.',
        pdfUrl: 'https://archive.org/download/tafsir-qurtubi/tafsir-qurtubi.pdf',
        size: '210 MB',
        category: 'classic',
        rating: 4.9
    },
    {
        id: 'al-saadi',
        title: 'تيسير الكريم الرحمن (السعدي)',
        author: 'الشيخ السعدي',
        description: 'تفسير سهل المأخذ، رصين العبارة، يعتني بالمقاصد الإيمانية والتربوية.',
        pdfUrl: 'https://archive.org/download/tafsir-saadi/tafsir-saadi.pdf',
        size: '48 MB',
        category: 'brief',
        rating: 5
    },
    {
        id: 'al-jalalayn',
        title: 'تفسير الجلالين',
        author: 'المحلي والسيوطي',
        description: 'تفسير ميسر وشامل، يعد من الكتب المرجعية للطلاب والمثقفين.',
        pdfUrl: 'https://archive.org/download/tafsir-jalalayn/tafsir-jalalayn.pdf',
        size: '18 MB',
        category: 'brief',
        rating: 4.8
    },
    {
        id: 'al-baghawi',
        title: 'معالم التنزيل (البغوي)',
        author: 'الإمام البغوي',
        description: 'تفسير متوسط يجمع بين الرواية والدراية، يلقب بمحيي السنة.',
        pdfUrl: 'https://archive.org/download/TafseerAlBaghawi/Tafseer_Al_Baghawi.pdf',
        size: '110 MB',
        category: 'classic',
        rating: 4.8
    },
    {
        id: 'fi-zilal',
        title: 'في ظلال القرآن',
        author: 'سيد قطب',
        description: 'نظرة دعوية واجتماعية وحركية لآيات القرآن الكريم في العصر الحديث.',
        pdfUrl: 'https://archive.org/download/Fi Zilal Al-Quran/Fi_Zilal_Al-Quran.pdf',
        size: '85 MB',
        category: 'modern',
        rating: 4.5
    },
    {
        id: 'al-wasit',
        title: 'التفسير الوسيط (طنطاوي)',
        author: 'د. محمد سيد طنطاوي',
        description: 'تفسير عصري، سهل العبارة، يجمع بين القديم والحديث في طرحه.',
        pdfUrl: 'https://archive.org/download/TafseerAlWaseet/Tafseer_Al-Waseet.pdf',
        size: '140 MB',
        category: 'modern',
        rating: 4.7
    }
];

interface TafsirBooksTabProps {
    onBack: () => void;
}

const TafsirBooksTab: React.FC<TafsirBooksTabProps> = ({ onBack }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<'all' | 'classic' | 'modern' | 'brief'>('all');

    const filteredBooks = TAFSIR_BOOKS.filter(book => 
        (book.title.includes(searchQuery) || book.author.includes(searchQuery)) &&
        (activeFilter === 'all' || book.category === activeFilter)
    );

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col h-full overflow-y-auto custom-scroll bg-[var(--theme-primary)] text-[var(--card-text)] rtl overflow-hidden"
        >
            {/* Header */}
            <div className="px-6 pt-12 pb-8 relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2" />
                
                <div className="flex items-center justify-between mb-8 relative z-10">
                    <div className="flex flex-col">
                        <h2 className="text-4xl font-black font-amiri leading-tight">مكتبة التفاسير</h2>
                        <p className="text-[var(--card-text-muted)] text-xs font-bold mt-1 uppercase tracking-widest">Digital PDF Library</p>
                    </div>
                    <BackButton onClick={onBack} />
                </div>

                {/* Search */}
                <FinderSearch 
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="ابحث عن كتاب أو مفسر..."
                />

                {/* Filters */}
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                    {(['all', 'classic', 'brief'] as const).map(f => (
                        <button
                            key={f}
                            onClick={() => setActiveFilter(f)}
                            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border ${
                                activeFilter === f 
                                ? 'bg-indigo-500 border-transparent text-black shadow-[0_0_20px_rgba(99,102,241,0.3)]' 
                                : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] hover:bg-gray-50 dark:hover:bg-zinc-800'
                            }`}
                        >
                            {f === 'all' ? 'الكل' : f === 'classic' ? 'أمهات الكتب' : 'مختصرات'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Books List */}
            <div className="px-6 pb-32 space-y-4 custom-scroll">
                <AnimatePresence mode="popLayout">
                    {filteredBooks.map((book, idx) => (
                        <motion.div
                            key={book.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 group hover:bg-gray-50 dark:hover:bg-zinc-800 hover:border-indigo-500/20 transition-all"
                        >
                            <div className="flex gap-6">
                                {/* Book Cover Meta */}
                                <div className="w-16 h-24 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-[var(--card-border)] flex flex-col items-center justify-center gap-2 flex-shrink-0 relative overflow-hidden group-hover:scale-105 transition-transform">
                                    <div className="absolute inset-0 bg-[var(--card-bg)] opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <FileText className="w-8 h-8 text-indigo-400" />
                                    <span className="text-[8px] font-black text-[var(--card-text-muted)] uppercase tracking-tighter">PDF</span>
                                </div>

                                <div className="flex-1 flex flex-col min-w-0">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h3 className="text-xl font-black font-amiri text-[var(--card-text)] group-hover:text-indigo-300 transition-colors truncate">{book.title}</h3>
                                            <p className="text-xs font-bold text-indigo-400/60 mt-0.5">{book.author}</p>
                                        </div>
                                        <div className="flex items-center gap-1 bg-[var(--card-bg)] px-2 py-0.5 rounded-lg border border-[var(--card-border)]">
                                            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                                            <span className="text-[10px] font-black text-[var(--card-text-muted)]">{book.rating}</span>
                                        </div>
                                    </div>
                                    
                                    <p className="text-[11px] text-[var(--card-text-muted)] font-medium mt-3 leading-relaxed line-clamp-2">
                                        {book.description}
                                    </p>

                                    <div className="mt-6 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center gap-1 text-[9px] font-black text-[var(--card-text-muted)] uppercase tracking-widest bg-[var(--card-bg)] px-2 py-1 rounded-md border border-[var(--card-border)]">
                                                <ArrowDownToLine className="w-3 h-3" />
                                                <span>{book.size}</span>
                                            </div>
                                            <span className="text-[9px] font-black text-indigo-500/40 uppercase tracking-widest">{book.category}</span>
                                        </div>
                                        <a 
                                            href={book.pdfUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-black shadow-lg shadow-indigo-500/20 hover:scale-110 active:scale-95 transition-all"
                                        >
                                            <Download className="w-4 h-4" />
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
                
                {filteredBooks.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 opacity-20">
                        <Book className="w-16 h-16 mb-4" />
                        <p className="text-sm font-bold font-amiri">لا توجد نتائج مطابقة</p>
                    </div>
                )}
            </div>

            {/* Storage Info Bar */}
            <div className="fixed bottom-24 left-6 right-6 z-[60]">
                <div className="bg-neutral-900/90  border border-[var(--card-border)] rounded-3xl p-4 flex items-center justify-between shadow-2xl">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                            <Info className="w-4 h-4 text-indigo-400" />
                        </div>
                        <p className="text-[10px] font-bold text-[var(--card-text-muted)] leading-tight">سيتم فتح الكتب في متصفحك أو تطبيق الـ PDF المختار بجهازك</p>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default TafsirBooksTab;
