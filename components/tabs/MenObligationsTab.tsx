import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  Search, 
  Copy, 
  Check, 
  Share2, 
  BookOpen, 
  CheckCircle2, 
  Sparkles, 
  ChevronDown
} from 'lucide-react';
import { MuslimManIcon, NobleQuranIcon } from '../icons/IslamicIcons';
import { AppSearchBar } from '../ui/AppSearchBar';
import type { Settings } from '../../types';
import { M3_SPRINGS } from '../../utils/m3Motion';
import { triggerHaptic } from '../../utils/haptics';
import CardShareModal, { CardShareData } from '../share/CardShareModal';

interface MenObligationsTabProps {
  onBack: () => void;
  settings: Settings;
}

interface Item {
  id: string;
  title: string;
  titleEn: string;
  category: 'worship' | 'family' | 'dress' | 'conduct';
  importance: 'fard_ayn' | 'duty';
  evidence: string;
  evidenceSource: string;
  explanation: string;
  rulings: string[];
}

const MEN_DATA: Item[] = [
  {
    id: 'm-1',
    title: 'صلاة الجماعة في المسجد والجمعة',
    titleEn: 'Congregational Prayer in the Mosque & Jumuah',
    category: 'worship',
    importance: 'fard_ayn',
    evidence: 'مَنْ سَمِعَ النِّدَاءَ فَلَمْ يَأْتِهِ، فَلَا صَلَاةَ لَهُ إِلَّا مِنْ عُذْرٍ • وَارْكَعُوا مَعَ الرَّاكِعِينَ',
    evidenceSource: 'رواه ابن ماجه وصححه الألباني • سورة البقرة: ٤٣',
    explanation: 'صلاة الجماعة في بيوت الله واجبة عيناً على الرجال القادرين غير المعذورين في الصلوات الخمس؛ وصلاة الجمعة فريضة مستقلة يأثم من تركها تهاوناً ويطبع على قلبه بعد ثلاث جمع.',
    rulings: [
      'وجوب إجابة المؤذن والسعي إلى المسجد للمستطيع',
      'صلاة الجمعة فرض عين على كل مسلم ذكر بالغ عاقل مقيم',
      'حرمة التخلف عنها إلا لعذر شرعي بيّن كمرض شديد أو خوف محقق',
      'الحرص على الصف الأول وميامن الصفوف وتسويتها'
    ]
  },
  {
    id: 'm-2',
    title: 'القوامة الرشيدة والنفقة الواجبة على الأهل',
    titleEn: 'Guardianship & Financial Maintenance',
    category: 'family',
    importance: 'fard_ayn',
    evidence: 'الرِّجَالُ قَوَّامُونَ عَلَى النِّسَاءِ بِمَا فَضَّلَ اللَّهُ بَعْضَهُمْ عَلَىٰ بَعْضٍ وَبِمَا أَنفَقُوا مِنْ أَمْوَالِهِمْ',
    evidenceSource: 'سورة النساء: ٣٤',
    explanation: 'القوامة تكليف وأمانة ورعاية وحماية لا تسلط ولا استبداد؛ وتلزم الرجل بالإنفاق على زوجته وأولاده بالمعروف من طعام وكسوة ومسكن ملائم وعلاج وفق وسعه وقدرته.',
    rulings: [
      'وجوب تأمين النفقة الكافية والمسكن الشرعي المستقل',
      'كفى بالمرء إثماً أن يضيّع من يقوت ويعول',
      'حماية الأسرة من أسباب الانحراف والفتن وأمرهم بإقامة الصلاة',
      'إدارة شؤون البيت بالشورى والعدل والحكمة'
    ]
  },
  {
    id: 'm-3',
    title: 'حسن المعاشرة وإكرام الزوجة والرفق بها',
    titleEn: 'Noble Character & Kindness to Spouse',
    category: 'family',
    importance: 'fard_ayn',
    evidence: 'وَعَاشِرُوهُنَّ بِالْمَعْرُوفِ • خَيْرُكُمْ خَيْرُكُمْ لِأَهْلِهِ وَأَنَا خَيْرُكُمْ لِأَهْلِي',
    evidenceSource: 'سورة النساء: ١٩ • سنن الترمذي وصححه الألباني',
    explanation: 'أمر الشارع الحكيم الزوج بمكارم الأخلاق مع أهله، وحسن الاستماع، والصفح عن الزلات، والرفق، وحرم الاعتداء أو الإهانة أو التقبيح بالقول واللسان.',
    rulings: [
      'حرمة ظلم الزوجة أو أخذ مهرها أو مالها بغير طيب نفس منها',
      'تجنب الألفاظ الجارحة والسباب والتقبيح',
      'المعاملة بالعدل التام والإنصاف حال التعدد',
      'الصبر على ما قد يصدر منها من ضيق والتأسي بهدي النبي ﷺ'
    ]
  },
  {
    id: 'm-4',
    title: 'ستر العورة وتحريم لبس الذهب والحرير الطبيعي',
    titleEn: 'Covering Awrah & Gold/Silk Prohibition',
    category: 'dress',
    importance: 'fard_ayn',
    evidence: 'حُرِّمَ لِبَاسُ الْحَرِيرِ وَالذَّهَبِ عَلَى ذُكُورِ أُمَّتِي، وَأُحِلَّ لِإِنَاثِهِمْ',
    evidenceSource: 'رواه الترمذي والنسائي وصححه الألباني',
    explanation: 'عورة الرجل أمام غير زوجته ما بين السرة إلى الركبة وجوباً، وحرم الله على ذكور الأمة التزين بالذهب أو الخواتم والسلاسل الذهبية ولبس الحرير الطبيعي الخالص حفاظاً على الشهامة وترك التشبه بالنساء.',
    rulings: [
      'وجوب ستر ما بين السرة والركبة في الصلاة وأمام الناس',
      'تحريم خواتم وسلاسل الذهب للرجل (ويجوز خاتم الفضة)',
      'تحريم الحرير الطبيعي إلا لمرض جلدي بحاجة طبية معتبرة',
      'حرمة الإسبال للخيلاء والتكبر في الثياب'
    ]
  },
  {
    id: 'm-5',
    title: 'غض البصر وحفظ الفرج ومجاهدة الشهوة',
    titleEn: 'Lowering the Gaze & Chastity',
    category: 'conduct',
    importance: 'fard_ayn',
    evidence: 'قُل لِّلْمُؤْمِنِينَ يَغُضُّوا مِنْ أَبْصَارِهِمْ وَيَحْفَظُوا فُرُوجَهُمْ ۚ ذَٰلِكَ أَزْكَىٰ لَهُمْ ۗ إِنَّ اللَّهَ خَبِيرٌ بِمَا يَصْنَعُونَ',
    evidenceSource: 'سورة النور: ٣٠',
    explanation: 'النظرة سهم مسموم من سهام إبليس؛ وأمر الله المؤمنين بصرف الأبصار عن عورات النساء والمشاهد المحرمة صيانة لطهارة القلب وعفة المجتمع.',
    rulings: [
      'صرف البصر فوراً عند الفجاءة لقول النبي ﷺ لعلي: (لا تتبع النظرة النظرة)',
      'اجتناب الخلوة بالمرأة الأجنبية دون محرم شرعي',
      'المسارعة إلى الزواج لمن استطاع الباءة، والصوم لمن عجز لكسر الشهوة',
      'تجنب مصافحة النساء الأجنبيات حفظاً للأمانة'
    ]
  },
  {
    id: 'm-6',
    title: 'طلب الرزق الحلال واجتناب الربا والغش',
    titleEn: 'Lawful Earning & Avoiding Usury and Deceit',
    category: 'conduct',
    importance: 'fard_ayn',
    evidence: 'يَا أَيُّهَا الَّذِينَ آمَنُوا كُلُوا مِن طَيِّبَاتِ مَا رَزَقْنَاكُمْ • وَأَحَلَّ اللَّهُ الْبَيْعَ وَحَرَّمَ الرِّبَا',
    evidenceSource: 'سورة البقرة: ١٧٢، ٢٧٥',
    explanation: 'على الرجل المسلم تحري الكسب الحلال الخالي من الربا والغش والتدليس؛ فإن الجسد الذي نبت من سحت فالنار أولى به، واللقمة الحرام تمنع استجابة الدعاء.',
    rulings: [
      'وجوب التثبت من سلامة المعاملات التجارية والعقود الشرعية',
      'حرمة الرشوة والربا بشتى أنواعه وأكل أموال الناس بالباطل',
      'الصدق والبيان في البيع والشراء لنيل البركة'
    ]
  }
];

export const MenObligationsTab: React.FC<MenObligationsTabProps> = ({ onBack, settings }) => {
  const isEnglish = settings.language === 'en';
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'worship' | 'family' | 'dress' | 'conduct'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(MEN_DATA[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareCardData, setShareCardData] = useState<CardShareData | null>(null);
  const [isCardShareOpen, setIsCardShareOpen] = useState(false);

  const filteredItems = useMemo(() => {
    return MEN_DATA.filter(item => {
      const matchCat = selectedCategory === 'all' || item.category === selectedCategory;
      const matchSearch = 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.explanation.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.rulings.some(r => r.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCat && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleCopy = (item: Item, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('light');
    const text = `【 ${item.title} 】\n\n📌 الدليل: ${item.evidence}\n[${item.evidenceSource}]\n\n📖 البيان: ${item.explanation}\n\n✅ من أحكامها:\n${item.rulings.map(r => `• ${r}`).join('\n')}\n\nتطبيق أجر - فرائض وأحكام الرجل`;
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleShareCard = (item: Item, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('selection');
    setShareCardData({
      type: 'obligation',
      title: isEnglish ? item.titleEn : item.title,
      subtitle: isEnglish ? 'Essential Obligation for Muslim Men' : 'واجب شرعي وفرائض خاصة بالرجل المسلم',
      content: item.evidence,
      translation: `${isEnglish ? 'Explanation' : 'البيان ومقصد الحكم'}:\n${item.explanation}\n\n${isEnglish ? 'Core Guidelines' : 'أبرز الأحكام'}:\n${item.rulings.map(r => `• ${r}`).join('\n')}`,
      source: item.evidenceSource,
      badge: isEnglish ? 'Mandatory for Men' : 'فرض لازم للرجل',
    });
    setIsCardShareOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#f8fafd] dark:bg-[#0f1115] text-slate-900 dark:text-slate-100 pb-28 pt-4 px-4 max-w-2xl mx-auto" dir={isEnglish ? 'ltr' : 'rtl'}>
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-slate-200/70 hover:bg-slate-300 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] flex items-center justify-center transition-colors cursor-pointer active:scale-95"
          >
            <ArrowRight className="w-5 h-5 rtl:rotate-0 ltr:rotate-180" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-[14px] bg-sky-500/10 dark:bg-sky-400/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shadow-2xs">
              <MuslimManIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-black leading-tight text-slate-900 dark:text-white">
                {isEnglish ? 'Obligations & Duties for Men' : 'فرائض وأحكام الرجل'}
              </h1>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {isEnglish ? 'Essential rulings from Quran & Sunnah' : 'الواجبات الشرعية والمسؤوليات المقررة'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-[26px] p-4 sm:p-5 mb-5 bg-gradient-to-br from-sky-600 via-sky-700 to-indigo-900 text-white shadow-md">
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-[11px] font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{isEnglish ? 'Mens Sacred Responsibilities' : 'مسؤولية وأمانة شرعية'}</span>
            </span>
            <p className="text-xs sm:text-sm text-sky-100 font-medium leading-relaxed max-w-md">
              « كُلُّكُمْ رَاعٍ وَكُلُّكُمْ مَسْؤولٌ عَنْ رَعِيَّتِهِ، فَالرَّجُلُ رَاعٍ فِي أَهْلِ بَيْتِهِ وَهُوَ مَسْؤولٌ عَنْهُمْ »
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/20">
            <MuslimManIcon className="w-7 h-7 text-white" />
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-3">
        <AppSearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={isEnglish ? 'Search obligations, rulings, and guidelines...' : 'ابحث في الواجبات، الأحكام، والتوجيهات...'}
          size="sm"
          themeStyle={settings.appStyle}
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-3 mb-2">
        {[
          { id: 'all', label: isEnglish ? 'All' : 'الكل' },
          { id: 'worship', label: isEnglish ? 'Worship' : 'العبادات والمسجد' },
          { id: 'family', label: isEnglish ? 'Family' : 'القوامة والأسرة' },
          { id: 'dress', label: isEnglish ? 'Dress' : 'اللباس والعورة' },
          { id: 'conduct', label: isEnglish ? 'Conduct' : 'العفة والمعاملات' },
        ].map(cat => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              setSelectedCategory(cat.id as any);
            }}
            className={`h-8.5 px-3.5 rounded-full text-xs font-bold transition-all cursor-pointer shrink-0 border ${
              selectedCategory === cat.id
                ? 'bg-sky-600 dark:bg-sky-500 text-white border-transparent shadow-2xs'
                : 'bg-white dark:bg-[#181a20] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-[#20242e]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Accordion Cards List */}
      <div className="space-y-3">
        {filteredItems.map(item => {
          const isExpanded = expandedId === item.id;
          return (
            <motion.div
              key={item.id}
              layout
              transition={M3_SPRINGS.expressiveTouch}
              className={`rounded-[22px] border transition-all overflow-hidden ${
                isExpanded
                  ? 'bg-white dark:bg-[#181a20] border-sky-300 dark:border-sky-500/40 shadow-sm'
                  : 'bg-white/80 dark:bg-[#14161c] border-slate-200/80 dark:border-white/[0.06] hover:border-slate-300 dark:hover:border-white/[0.12]'
              }`}
            >
              {/* Card Header */}
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setExpandedId(isExpanded ? null : item.id);
                }}
                className="w-full p-4 flex items-center justify-between text-start cursor-pointer select-none gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-9 h-9 rounded-[13px] flex items-center justify-center shrink-0 ${
                    isExpanded
                      ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                      : 'bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-slate-400'
                  }`}>
                    <CheckCircle2 className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-tight">
                      {isEnglish ? item.titleEn : item.title}
                    </h3>
                    <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40 px-2 py-0.5 rounded-full inline-block mt-1">
                      {isEnglish ? 'Mandatory Duty' : 'فرض لازم'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => handleShareCard(item, e)}
                    className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.08] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                    title={isEnglish ? 'Share as Islamic Card' : 'مشاركة كبطاقة مصممة'}
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleCopy(item, e)}
                    className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.08] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                    title="نسخ"
                  >
                    {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                </div>
              </button>

              {/* Card Body */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={M3_SPRINGS.expressiveTouch}
                    className="px-4 pb-4 pt-1 border-t border-slate-100 dark:border-white/[0.06] text-xs space-y-3"
                  >
                    {/* Quran / Hadith Evidence Box */}
                    <div className="p-3 rounded-[16px] bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/60 dark:border-sky-500/20">
                      <div className="flex items-center gap-1 text-[11px] font-bold text-sky-700 dark:text-sky-300 mb-1">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{isEnglish ? 'Scriptural Evidence:' : 'الدليل الشرعي:'}</span>
                      </div>
                      <p className="font-amiri font-bold text-sm leading-loose text-slate-800 dark:text-slate-100">
                        « {item.evidence} »
                      </p>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-1">
                        {item.evidenceSource}
                      </span>
                    </div>

                    {/* Explanation */}
                    <div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">
                        {isEnglish ? 'Explanation & Purpose:' : 'البيان ومقصد الحكم:'}
                      </span>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {item.explanation}
                      </p>
                    </div>

                    {/* Specific Rulings */}
                    <div className="p-3 rounded-[16px] bg-slate-50 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.05]">
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                        {isEnglish ? 'Core Rulings & Guidelines:' : 'أبرز الأحكام والضوابط:'}
                      </span>
                      <ul className="space-y-1.5">
                        {item.rulings.map((r, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-slate-600 dark:text-slate-300 leading-normal">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-1.5 shrink-0" />
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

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

export default MenObligationsTab;
