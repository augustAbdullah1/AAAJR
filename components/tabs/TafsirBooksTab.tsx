import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, Download, Search, Bookmark, Star, ArrowDownToLine, 
  Info, FileText, CheckCircle2, Share2, Sparkles, X, ExternalLink,
  BookmarkCheck, ArrowRight, Eye, Layers, RotateCcw
} from 'lucide-react';
import { toArabicNumerals } from '../../translations';
import { M3_SPRINGS } from '../../utils/m3Motion';

export interface TafsirBook {
  id: string;
  title: string;
  author: string;
  description: string;
  pdfUrl: string;
  size: string;
  category: 'classic' | 'modern' | 'brief';
  categoryName: string;
  rating: number;
  color: string;
  pages?: number;
  highlight?: string;
}

export const TAFSIR_BOOKS: TafsirBook[] = [
  {
    id: 'al-tabari',
    title: 'جامع البيان (تفسير الطبري)',
    author: 'الإمام ابن جرير الطبري',
    description: 'شيخ المفسرين، والمرجع الأول والأهم في مدرسة التفسير بالمأثور والأسانيد وصحة الرواية.',
    pdfUrl: 'https://archive.org/download/TafseerAtTabari/Tafseer_At-Tabari.pdf',
    size: '420 MB',
    category: 'classic',
    categoryName: 'أمهات الكتب',
    rating: 5.0,
    color: '#f59e0b',
    pages: 6500,
    highlight: 'العمدة الأولى في التفسير بالمأثور'
  },
  {
    id: 'ibn-kathir',
    title: 'تفسير القرآن العظيم (ابن كثير)',
    author: 'الإمام عماد الدين ابن كثير',
    description: 'أشهر كتب التفسير بالمأثور، يعتمد على تفسير القرآن بالقرآن والحديث الشريف الصحيح.',
    pdfUrl: 'https://archive.org/download/tafsir-ibn-kathir/tafsir-ibn-kathir.pdf', 
    size: '150 MB',
    category: 'classic',
    categoryName: 'أمهات الكتب',
    rating: 5.0,
    color: '#3b82f6',
    pages: 3200,
    highlight: 'تفسير القرآن بالقرآن والسنة'
  },
  {
    id: 'al-qurtubi',
    title: 'الجامع لأحكام القرآن (القرطبي)',
    author: 'الإمام شمس الدين القرطبي',
    description: 'يعتني بالتفسير الفقهي واستنباط الأحكام الشرعية ومسائل الإجماع والخلاف مع اللغة والقراءات.',
    pdfUrl: 'https://archive.org/download/tafsir-qurtubi/tafsir-qurtubi.pdf',
    size: '210 MB',
    category: 'classic',
    categoryName: 'أمهات الكتب',
    rating: 4.9,
    color: '#10b981',
    pages: 4500,
    highlight: 'الموسوعة الفقهية للآيات والأحكام'
  },
  {
    id: 'al-saadi',
    title: 'تيسير الكريم الرحمن (السعدي)',
    author: 'الشيخ عبد الرحمن السعدي',
    description: 'تفسير سهل العبارة والمأخذ، يعتني بالهدايات والمقاصد الإيمانية والتربوية وخلوه من الإسرائيليات.',
    pdfUrl: 'https://archive.org/download/tafsir-saadi/tafsir-saadi.pdf',
    size: '48 MB',
    category: 'brief',
    categoryName: 'المختصرات',
    rating: 5.0,
    color: '#ec4899',
    pages: 980,
    highlight: 'ميسر ونافع لكل مسلم ومسلمة'
  },
  {
    id: 'al-jalalayn',
    title: 'تفسير الجلالين',
    author: 'الإمامان المحلي والسيوطي',
    description: 'تفسير ميسر ومكثف، يوضح غريب الألفاظ ومعاني الآيات بوجازة ودقة فائقة.',
    pdfUrl: 'https://archive.org/download/tafsir-jalalayn/tafsir-jalalayn.pdf',
    size: '18 MB',
    category: 'brief',
    categoryName: 'المختصرات',
    rating: 4.8,
    color: '#8b5cf6',
    pages: 620,
    highlight: 'أوجز التفاسير لفظاً وأغزرها معنى'
  },
  {
    id: 'al-baghawi',
    title: 'معالم التنزيل (تفسير البغوي)',
    author: 'الإمام الحسين بن مسعود البغوي',
    description: 'تفسير متوسط يجمع بين الرواية والدراية، يشتهر بالسلامة من البدع والموضوعات.',
    pdfUrl: 'https://archive.org/download/TafseerAlBaghawi/Tafseer_Al_Baghawi.pdf',
    size: '110 MB',
    category: 'classic',
    categoryName: 'أمهات الكتب',
    rating: 4.8,
    color: '#06b6d4',
    pages: 2400,
    highlight: 'نقاء العقيدة وحسن الاختيار'
  },
  {
    id: 'al-wasit',
    title: 'التفسير الوسيط (طنطاوي)',
    author: 'د. محمد سيد طنطاوي',
    description: 'تفسير عصري وأكاديمي، بأسلوب بياني ومبسط يناسب القارئ المعاصر مع التبويب البديع.',
    pdfUrl: 'https://archive.org/download/TafseerAlWaseet/Tafseer_Al-Waseet.pdf',
    size: '140 MB',
    category: 'modern',
    categoryName: 'معاصرة',
    rating: 4.7,
    color: '#14b8a6',
    pages: 2800,
    highlight: 'بياني معاصر وميسر'
  },
  {
    id: 'fi-zilal',
    title: 'في ظلال القرآن',
    author: 'الأستاذ سيد قطب',
    description: 'قراءة تدبرية وعصرية لمقاصد الآيات الكريمة والجانب الحركي والتربوي والوجداني.',
    pdfUrl: 'https://archive.org/download/Fi Zilal Al-Quran/Fi_Zilal_Al-Quran.pdf',
    size: '85 MB',
    category: 'modern',
    categoryName: 'معاصرة',
    rating: 4.6,
    color: '#f43f5e',
    pages: 3500,
    highlight: 'تدبر بياني ووجداني بديع'
  }
];

interface TafsirBooksTabProps {
  onBack: () => void;
  isEnglish?: boolean;
}

export const TafsirBooksTab: React.FC<TafsirBooksTabProps> = ({ onBack, isEnglish = false }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'classic' | 'brief' | 'modern' | 'saved'>('all');
  const [savedBookIds, setSavedBookIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ajar_saved_tafsir_books') || '[]');
    } catch {
      return [];
    }
  });
  const [selectedBookForDetails, setSelectedBookForDetails] = useState<TafsirBook | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2800);
  };

  useEffect(() => {
    localStorage.setItem('ajar_saved_tafsir_books', JSON.stringify(savedBookIds));
  }, [savedBookIds]);

  const toggleSaveBook = (id: string, title: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if ('vibrate' in navigator) navigator.vibrate(10);
    const isSaved = savedBookIds.includes(id);
    if (isSaved) {
      setSavedBookIds(prev => prev.filter(item => item !== id));
      showToast(isEnglish ? `Removed "${title}" from bookmarks` : `تمت إزالة "${title}" من المحفوظات`);
    } else {
      setSavedBookIds(prev => [...prev, id]);
      showToast(isEnglish ? `Saved "${title}" to your library 🔖` : `تم حفظ "${title}" في كتبك المفضلة 🔖`);
    }
  };

  const handleShareBook = async (book: TafsirBook, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const shareText = `📖 كتاب تفسير: ${book.title}\nالمؤلف: ${book.author}\n${book.description}\n\nتحميل وقراءة مباشرة:\n${book.pdfUrl}\n\nمن تطبيق آجر 💚`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: book.title,
          text: shareText
        });
      } catch (err) {
        console.log(err);
      }
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      if ('vibrate' in navigator) navigator.vibrate(10);
      showToast(isEnglish ? 'Book details copied to clipboard 📋' : 'تم نسخ رابط وتفاصيل الكتاب للمشاركة 📋');
    }
  };

  const filteredBooks = useMemo(() => {
    return TAFSIR_BOOKS.filter(book => {
      const matchesCategory = 
        activeCategory === 'all' ? true :
        activeCategory === 'saved' ? savedBookIds.includes(book.id) :
        book.category === activeCategory;

      const query = searchQuery.trim().toLowerCase();
      const matchesSearch = !query || 
        book.title.toLowerCase().includes(query) || 
        book.author.toLowerCase().includes(query) ||
        book.description.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, activeCategory, savedBookIds]);

  return (
    <div 
      className="flex flex-col min-h-screen pb-36 pt-2 px-3.5 sm:px-6 max-w-4xl mx-auto w-full select-none bg-[#f8fafd] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] font-sans transition-colors relative" 
      dir={isEnglish ? 'ltr' : 'rtl'}
    >
      
      {/* 🌟 1. GOOGLE MATERIAL 3 TOP APP BAR */}
      <header className="w-full flex items-center justify-between gap-3 pt-2 pb-2">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-[#f0f4f9] hover:bg-[#e4ecf7] dark:bg-[#1e1f24] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer active:scale-95 border border-slate-200/60 dark:border-white/[0.04] shadow-2xs"
            aria-label="Back"
          >
            <ArrowRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
          </button>
          
          <div className="flex flex-col text-start">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1f1f1f] dark:text-[#e3e3e3]">
                {isEnglish ? 'Tafsir Books Library' : 'مكتبة تفاسير القرآن'}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                {toArabicNumerals(TAFSIR_BOOKS.length)} {isEnglish ? 'Books' : 'كتب معتمدة'}
              </span>
            </div>
            <p className="text-xs font-medium text-[#747775] dark:text-[#8e918f] mt-0.5">
              {isEnglish ? 'Authentic classic and contemporary Quranic exegesis (PDF)' : 'أمهات كتب التفسير والمختصرات الموثوقة بصيغة PDF'}
            </p>
          </div>
        </div>

        {/* Bookmarks Counter Button */}
        <button
          onClick={() => {
            if ('vibrate' in navigator) navigator.vibrate(8);
            setActiveCategory(prev => prev === 'saved' ? 'all' : 'saved');
          }}
          className={`h-9 px-3.5 rounded-full font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs border ${
            activeCategory === 'saved'
              ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] border-transparent'
              : 'bg-[#f0f4f9] dark:bg-[#1e1f24] text-[#444746] dark:text-[#c4c7c5] border-slate-200/60 dark:border-white/[0.04]'
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${activeCategory === 'saved' ? 'fill-current' : ''}`} />
          <span>{isEnglish ? 'Saved' : 'المحفوظات'} ({toArabicNumerals(savedBookIds.length)})</span>
        </button>
      </header>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[300] bg-[#1f1f1f]/95 dark:bg-white/95 text-white dark:text-[#1f1f1f] px-4 py-2 rounded-full shadow-2xl text-xs font-bold flex items-center gap-2 border border-white/20 dark:border-black/10 backdrop-blur-md"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🌟 2. M3 HERO CARD */}
      <motion.div 
        layout
        transition={M3_SPRINGS.expressiveSpatial}
        className="w-full mt-2 rounded-[28px] p-5 sm:p-6 bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs relative overflow-hidden flex items-center justify-between gap-4"
      >
        <div className="text-start space-y-1 z-10 min-w-0 flex-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0b57d0] dark:text-[#a8c7fa] bg-[#c2e7ff] dark:bg-[#004a77] px-2.5 py-0.5 rounded-full inline-block">
            {isEnglish ? 'Authentic Exegesis' : 'خزانة العلم والتفسير'}
          </span>
          <h2 className="text-lg sm:text-xl font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3] pt-1">
            {isEnglish ? 'Verified Exegesis of the Quran' : 'أمهات كتب التفسير ومختصراتها المعتمدة'}
          </h2>
          <p className="text-xs text-[#444746] dark:text-[#c4c7c5] font-medium leading-relaxed">
            {isEnglish ? 'Download or read full authorized PDF copies by the greatest Islamic scholars.' : 'تحميل وقراءة مباشرة لأشهر كتب التفسير بالمأثور والدراية لكبار أئمة الإسلام.'}
          </p>
        </div>

        <div className="w-14 h-14 rounded-[20px] bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] flex items-center justify-center shrink-0 shadow-2xs">
          <BookOpen className="w-7 h-7" />
        </div>
      </motion.div>

      {/* 🌟 3. GOOGLE SEARCH BAR */}
      <div className="mt-3.5 w-full relative flex items-center rounded-full px-4 py-2 bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e8edf5] dark:hover:bg-[#282a33] transition-all border border-slate-200/60 dark:border-white/[0.04] focus-within:border-[#0b57d0] focus-within:ring-2 focus-within:ring-[#0b57d0]/20 shadow-2xs">
        <Search className="w-4 h-4 text-[#747775] dark:text-[#8e918f] shrink-0 me-2.5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={isEnglish ? 'Search book title, author or keyword...' : 'ابحث باسم الكتاب، المفسر، أو الكلمات المفتاحية...'}
          className="w-full min-w-0 bg-transparent text-[#1f1f1f] dark:text-[#e3e3e3] placeholder-[#747775] dark:placeholder-[#8e918f] text-[13px] font-medium focus:outline-none"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer shrink-0 ms-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 🌟 4. FILTER CHIPS */}
      <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'all', label: isEnglish ? 'All Books' : 'جميع الكتب', count: TAFSIR_BOOKS.length },
          { id: 'classic', label: isEnglish ? 'Classic Mother Books' : 'أمهات الكتب', count: TAFSIR_BOOKS.filter(b => b.category === 'classic').length },
          { id: 'brief', label: isEnglish ? 'Concise & Brief' : 'المختصرات', count: TAFSIR_BOOKS.filter(b => b.category === 'brief').length },
          { id: 'modern', label: isEnglish ? 'Contemporary' : 'تفاسير معاصرة', count: TAFSIR_BOOKS.filter(b => b.category === 'modern').length },
        ].map(tab => {
          const isActive = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                if ('vibrate' in navigator) navigator.vibrate(8);
                setActiveCategory(tab.id as any);
              }}
              className={`h-9 px-3.5 rounded-full flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                isActive
                  ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shadow-2xs'
                  : 'bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] border border-slate-200/60 dark:border-white/[0.04]'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                isActive ? 'bg-white/25 text-white dark:text-[#041e49]' : 'bg-black/5 dark:bg-white/10'
              }`}>
                {toArabicNumerals(tab.count)}
              </span>
            </button>
          );
        })}
      </div>

      {/* 🌟 5. BOOKS GRID (M3 TONAL CARDS) */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <AnimatePresence mode="popLayout">
          {filteredBooks.map(book => {
            const isSaved = savedBookIds.includes(book.id);

            return (
              <motion.div
                key={book.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={M3_SPRINGS.expressiveSpatial}
                onClick={() => setSelectedBookForDetails(book)}
                className="p-4 sm:p-5 rounded-[24px] bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs flex flex-col justify-between transition-all cursor-pointer text-start space-y-3"
              >
                {/* Top Row: Category badge + Bookmark */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#e8f0fe] dark:bg-[#004a77]/30 text-[#0b57d0] dark:text-[#a8c7fa] border border-[#d3e3fd] dark:border-[#a8c7fa]/20">
                    {book.categoryName}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleShareBook(book, e)}
                      className="p-1.5 rounded-full text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                      title={isEnglish ? 'Share' : 'مشاركة'}
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => toggleSaveBook(book.id, book.title, e)}
                      className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                        isSaved ? 'text-amber-500 bg-amber-500/15' : 'text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                      title={isSaved ? (isEnglish ? 'Unsave' : 'إزالة') : (isEnglish ? 'Save' : 'حفظ')}
                    >
                      <Bookmark className="w-3.5 h-3.5" fill={isSaved ? "currentColor" : "none"} />
                    </button>
                  </div>
                </div>

                {/* Middle: Title & Author */}
                <div>
                  <h3 className="text-base sm:text-lg font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3] leading-snug">
                    {book.title}
                  </h3>
                  <p className="text-xs font-bold text-[#0b57d0] dark:text-[#a8c7fa] mt-0.5">
                    {book.author}
                  </p>
                  <p className="text-xs text-[#444746] dark:text-[#c4c7c5] font-medium mt-1.5 leading-relaxed break-words">
                    {book.description}
                  </p>
                </div>

                {/* Bottom Row: Metadata & Direct Link */}
                <div className="pt-2 border-t border-slate-200/50 dark:border-white/[0.04] flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-[#747775] dark:text-[#8e918f]">
                    <span className="flex items-center gap-1">
                      <FileText className="w-3 h-3 text-[#0b57d0] dark:text-[#a8c7fa]" />
                      <span>{book.size}</span>
                    </span>
                    {book.pages && (
                      <>
                        <span>•</span>
                        <span>{toArabicNumerals(book.pages)} {isEnglish ? 'pages' : 'صفحة'}</span>
                      </>
                    )}
                  </div>

                  <a
                    href={book.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="h-8 px-3 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] font-bold text-[11px] flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs"
                  >
                    <Download className="w-3 h-3" />
                    <span>{isEnglish ? 'Read PDF' : 'قراءة PDF'}</span>
                  </a>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredBooks.length === 0 && (
          <div className="col-span-1 sm:col-span-2 py-16 flex flex-col items-center justify-center text-center rounded-[28px] border border-slate-200/60 dark:border-white/[0.05] bg-[#f0f4f9] dark:bg-[#1e1f24] space-y-2">
            <BookOpen className="w-10 h-10 text-[#747775] dark:text-[#8e918f] mb-1" />
            <p className="text-xs font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
              {isEnglish ? 'No matching books found' : 'لم يتم العثور على أي كتاب مطابق'}
            </p>
            <p className="text-[11px] text-[#747775] dark:text-[#8e918f]">
              {isEnglish ? 'Try clearing filters or search terms' : 'جرب تغيير عبارة البحث أو اختيار تصنيف آخر'}
            </p>
          </div>
        )}
      </div>

      {/* 🌟 6. BOOK DETAILS MODAL */}
      <AnimatePresence>
        {selectedBookForDetails && (
          <div 
            className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            dir={isEnglish ? 'ltr' : 'rtl'}
            onClick={() => setSelectedBookForDetails(null)}
          >
            <motion.div 
              initial={{ scale: 0.94, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 12, opacity: 0 }}
              transition={M3_SPRINGS.expressiveSpatial}
              className="w-full max-w-md bg-[#f8fafd] dark:bg-[#1f2026] border border-slate-200/80 dark:border-white/[0.08] rounded-[28px] p-6 text-start overflow-hidden shadow-xl relative"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/60 dark:border-white/[0.08]">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                  {selectedBookForDetails.categoryName}
                </span>

                <button 
                  onClick={() => setSelectedBookForDetails(null)}
                  className="w-8 h-8 rounded-full bg-black/5 hover:bg-black/10 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-[#444746] dark:text-[#c4c7c5] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="space-y-3">
                <h2 className="text-xl font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {selectedBookForDetails.title}
                </h2>
                <p className="text-xs font-bold text-[#0b57d0] dark:text-[#a8c7fa]">
                  {selectedBookForDetails.author}
                </p>
                <div className="p-4 rounded-[20px] bg-[#f0f4f9] dark:bg-[#282a33] border border-slate-200/60 dark:border-white/[0.04]">
                  <p className="text-xs text-[#1f1f1f] dark:text-[#e3e3e3] leading-relaxed font-medium">
                    {selectedBookForDetails.description}
                  </p>
                  {selectedBookForDetails.highlight && (
                    <div className="mt-2.5 pt-2 border-t border-slate-200/40 dark:border-white/[0.04] text-[11.5px] font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{selectedBookForDetails.highlight}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-3 rounded-[16px] bg-[#f0f4f9] dark:bg-[#282a33] text-center">
                    <span className="text-[10px] text-[#747775] dark:text-[#8e918f] block">{isEnglish ? 'File Size' : 'حجم الملف'}</span>
                    <span className="font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">{selectedBookForDetails.size}</span>
                  </div>
                  <div className="p-3 rounded-[16px] bg-[#f0f4f9] dark:bg-[#282a33] text-center">
                    <span className="text-[10px] text-[#747775] dark:text-[#8e918f] block">{isEnglish ? 'Pages' : 'عدد الصفحات'}</span>
                    <span className="font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">{toArabicNumerals(selectedBookForDetails.pages || 1000)}</span>
                  </div>
                </div>

                <div className="pt-2 flex gap-2.5">
                  <a
                    href={selectedBookForDetails.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] font-bold text-xs flex items-center justify-center gap-2 shadow-2xs cursor-pointer active:scale-95"
                  >
                    <Download className="w-4 h-4" />
                    <span>{isEnglish ? 'Download Full PDF' : 'تحميل وقراءة الكتاب (PDF)'}</span>
                  </a>
                  <button
                    onClick={() => toggleSaveBook(selectedBookForDetails.id, selectedBookForDetails.title)}
                    className="p-3 rounded-full bg-[#f0f4f9] dark:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] hover:text-[#0b57d0] dark:hover:text-[#a8c7fa] border border-slate-200/60 dark:border-white/[0.06] cursor-pointer"
                  >
                    <Bookmark className="w-4 h-4" fill={savedBookIds.includes(selectedBookForDetails.id) ? "currentColor" : "none"} />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default TafsirBooksTab;
