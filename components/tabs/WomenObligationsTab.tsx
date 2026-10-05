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
import { HijabWomanIcon } from '../icons/IslamicIcons';
import { AppSearchBar } from '../ui/AppSearchBar';
import type { Settings } from '../../types';
import { M3_SPRINGS } from '../../utils/m3Motion';
import { triggerHaptic } from '../../utils/haptics';
import CardShareModal, { CardShareData } from '../share/CardShareModal';

interface WomenObligationsTabProps {
  onBack: () => void;
  settings: Settings;
}

interface Item {
  id: string;
  title: string;
  titleEn: string;
  category: 'hijab' | 'worship' | 'family' | 'modesty';
  importance: 'fard_ayn' | 'duty';
  evidence: string;
  evidenceSource: string;
  explanation: string;
  rulings: string[];
}

const WOMEN_DATA: Item[] = [
  {
    id: 'w-1',
    title: 'الحجاب الشرعي الساتر الكامل وشروطه',
    titleEn: 'The Full Islamic Hijab & Its Conditions',
    category: 'hijab',
    importance: 'fard_ayn',
    evidence: 'يَا أَيُّهَا النَّبِيُّ قُل لِّأَزْوَاجِكَ وَبَنَاتِكَ وَنِسَاءِ الْمُؤْمِنِينَ يُدْنِينَ عَلَيْهِنَّ مِن جَلَابِيبِهِنَّ ۚ ذَٰلِكَ أَدْنَىٰ أَن يُعْرَفْنَ فَلَا يُؤْذَيْنَ',
    evidenceSource: 'سورة الأحزاب: ٥٩',
    explanation: 'الحجاب تاج العفة وعبادة وطاعة لله ورسوله؛ أوجبه الله لصيانة المرأة ورفعة شأنها، وشروطه المقررة: أن يستوعب البدن، ولا يكون زينة في نفسه، وألا يشف ولا يصف تفاصيل الجسد، ولا يكون معطراً.',
    rulings: [
      'تغطية الرأس والشعر والنحر وسائر الجسد أمام الرجال الأجانب',
      'أن يكون الثوب واسعاً فضفاضاً غير ضيق يحدد معالم الجسد',
      'ألا يكون شفافاً يرى ما تحته',
      'اجتناب التعطر والبخور عند الخروج أمام الرجال الأجانب لقوله ﷺ: (أيما امرأة استعطرت فمرت على قوم ليجدوا ريحها فهي كذا وكذا)'
    ]
  },
  {
    id: 'w-2',
    title: 'طاعة الزوج بالمعروف وحفظ غيبته وبيته',
    titleEn: 'Obedience to Husband in Righteousness & Guarding Home',
    category: 'family',
    importance: 'fard_ayn',
    evidence: 'إِذَا صَلَّتْ الْمَرْأَةُ خَمْسَهَا، وَصَامَتْ شَهْرَهَا، وَحَصَّنَتْ فَرْجَهَا، وَأَطَاعَتْ بَعْلَهَا؛ دَخَلَتْ مِنْ أَيِّ أَبْوَابِ الْجَنَّةِ شَاءَتْ',
    evidenceSource: 'رواه ابن حبان وصححه الألباني',
    explanation: 'عظم الشرع حق الزوج وجعل طاعته بالمعروف من أعظم أسباب الفوز بالجنة، وحفظ سره وماله ورعاية بيته وأولاده صمام أمان الأسرة المسلمة.',
    rulings: [
      'طاعته في غير معصية الخالق، إذ لا طاعة لمخلوق في معصية الخالق',
      'حفظ سره وماله وأمانته في حضوره وغيبته',
      'عدم إدخال بيت الزوجية من يكرهه الزوج',
      'إجابة دعوته للفراش بالمعروف وعدم الامتناع بغير عذر صحي معتبر'
    ]
  },
  {
    id: 'w-3',
    title: 'أحكام طهارة الحيض والنفاس وقضاء الصوم',
    titleEn: 'Purification from Menses/Postnatal & Fasting Makeup',
    category: 'worship',
    importance: 'fard_ayn',
    evidence: 'وَيَسْأَلُونَكَ عَنِ الْمَحِيضِ ۖ قُلْ هُوَ أَذًى فَاعْتَزِلُوا النِّسَاءَ فِي الْمَحِيضِ • كُنَّا نُؤْمَرُ بِقَضَاءِ الصَّوْمِ وَلَا نُؤْمَرُ بِقَضَاءِ الصَّلَاةِ',
    evidenceSource: 'سورة البقرة: ٢٢٢ • صحيح مسلم عن عائشة رضي الله عنها',
    explanation: 'أحكام الدماء الطبيعية من فروض الأعيان على كل مسلمة؛ يحرم مع الحيض والنفاس الصلاة والصيام ومس المصحف والجماع، ويسقط قضاء الصلاة رحمة بها، ويلزمها قضاء أيام الصيام بعد رمضان.',
    rulings: [
      'وجوب الغسل الكامل بالماء الطهور عند انقطاع الدم ورؤية القصة البيضاء أو الجفوف التام',
      'قضاء أيام رمضان المفطرة قبل دخول رمضان القادم',
      'الصلاة لا تقضى رحمة من الله وتخفيفاً',
      'معرفة الفرق بين دم الحيض الطبيعي ودم الاستحاضة الذي يلزم معه الوضوء لكل صلاة'
    ]
  },
  {
    id: 'w-4',
    title: 'الحياء الشرعي وتجنب الخضوع بالقول والتبرج',
    titleEn: 'Islamic Modesty & Avoiding Wanton Display',
    category: 'modesty',
    importance: 'fard_ayn',
    evidence: 'فَلَا تَخْضَعْنَ بِالْقَوْلِ فَيَطْمَعَ الَّذِي فِي قَلْبِهِ مَرَضٌ وَقُلْنَ قَوْلًا مَّعْرُوفًا • وَقَرْنَ فِي بُيُوتِكُنَّ وَلَا تَبَرَّجْنَ تَبَرُّجَ الْجَاهِلِيَّةِ الْأُولَىٰ',
    evidenceSource: 'سورة الأحزاب: ٣٢، ٣٣',
    explanation: 'الحياء زينة المرأة المسلمة وتاجها، والنهي عن الخضوع بالقول يعني التحدث مع الرجال الأجانب بالجد والوقار والحاجة دون ترخيم للصوت أو ميوعة، والنهي عن التبرج وإظهار المفاتن.',
    rulings: [
      'التحدث عند الحاجة بصوت طبيعي محتشم دون ترخيم أو ضحك مع الأجانب',
      'تجنب إظهار الزينة الخفية أو استخدام أدوات التجميل خارج المنزل أمام الأجانب',
      'غض البصر وحفظ القلب عن التعلق المحرم',
      'عدم الخلوة بالأجنبي ولو كان قريباً غير محرم (الحمو الموت)'
    ]
  },
  {
    id: 'w-5',
    title: 'بر الوالدين وصلة الأرحام وتربية النشء',
    titleEn: 'Filial Piety, Kinship & Raising Pious Children',
    category: 'family',
    importance: 'duty',
    evidence: 'وَوَصَّيْنَا الْإِنسَانَ بِوَالِدَيْهِ إِحْسَانًا • وَالْمَرْأَةُ رَاعِيَةٌ فِي بَيْتِ زَوْجِهَا وَمَسْؤولَةٌ عَنْ رَعِيَّتِهَا',
    evidenceSource: 'سورة الأحقاف: ١٥ • متفق عليه',
    explanation: 'للمرأة دور محوري في بناء الأمة من خلال غرس التوحيد وحب النبي ﷺ في نفوس الأبناء، والبر بأمها وأبيها وصلة رحمها وتعهد أهلها بالدعاء والصلة.',
    rulings: [
      'بر الوالدين حق دائم لا يسقطه الزواج مع الموازنة بحق الزوج',
      'غرس الصلاة والقرآن في قلوب الصغار منذ سن السابعة',
      'التلطف وإشاعة السكينة والمودة في البيت المسلم'
    ]
  }
];

export const WomenObligationsTab: React.FC<WomenObligationsTabProps> = ({ onBack, settings }) => {
  const isEnglish = settings.language === 'en';
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'hijab' | 'worship' | 'family' | 'modesty'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(WOMEN_DATA[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareCardData, setShareCardData] = useState<CardShareData | null>(null);
  const [isCardShareOpen, setIsCardShareOpen] = useState(false);

  const filteredItems = useMemo(() => {
    return WOMEN_DATA.filter(item => {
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
    const text = `【 ${item.title} 】\n\n📌 الدليل: ${item.evidence}\n[${item.evidenceSource}]\n\n📖 البيان: ${item.explanation}\n\n✅ من أحكامها:\n${item.rulings.map(r => `• ${r}`).join('\n')}\n\nتطبيق أجر - فرائض وأحكام المرأة`;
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
      subtitle: isEnglish ? 'Essential Obligation for Muslim Women' : 'واجب شرعي وفرائض خاصة بالمرأة المسلمة',
      content: item.evidence,
      translation: `${isEnglish ? 'Explanation' : 'البيان ومقصد الحكم'}:\n${item.explanation}\n\n${isEnglish ? 'Core Guidelines' : 'أبرز الأحكام'}:\n${item.rulings.map(r => `• ${r}`).join('\n')}`,
      source: item.evidenceSource,
      badge: isEnglish ? 'Mandatory for Women' : 'فرض لازم للمرأة',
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
            <div className="w-10 h-10 rounded-[14px] bg-rose-500/10 dark:bg-rose-400/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-2xs">
              <HijabWomanIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-black leading-tight text-slate-900 dark:text-white">
                {isEnglish ? 'Obligations & Rulings for Women' : 'فرائض وأحكام المرأة'}
              </h1>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {isEnglish ? 'Essential Islamic guidance & rulings' : 'أحكام العفة والطهارة والواجبات الشرعية'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-[26px] p-4 sm:p-5 mb-5 bg-gradient-to-br from-rose-600 via-rose-700 to-purple-900 text-white shadow-md">
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-[11px] font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{isEnglish ? 'Virtues of the Pious Woman' : 'تاج العفة والطهارة'}</span>
            </span>
            <p className="text-xs sm:text-sm text-rose-100 font-medium leading-relaxed max-w-md">
              « الدُّنْيَا مَتَاعٌ، وَخَيْرُ مَتَاعِ الدُّنْيَا الْمَرْأَةُ الصَّالِحَةُ »
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/20">
            <HijabWomanIcon className="w-7 h-7 text-white" />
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
          { id: 'hijab', label: isEnglish ? 'Hijab' : 'الحجاب واللباس' },
          { id: 'worship', label: isEnglish ? 'Worship' : 'الطهارة والصلوات' },
          { id: 'family', label: isEnglish ? 'Family' : 'حق الزوج والأسرة' },
          { id: 'modesty', label: isEnglish ? 'Modesty' : 'الحياء والعفة' },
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
                ? 'bg-rose-600 dark:bg-rose-500 text-white border-transparent shadow-2xs'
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
                  ? 'bg-white dark:bg-[#181a20] border-rose-300 dark:border-rose-500/40 shadow-sm'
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
                      ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                      : 'bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-slate-400'
                  }`}>
                    <CheckCircle2 className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-tight">
                      {isEnglish ? item.titleEn : item.title}
                    </h3>
                    <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-full inline-block mt-1">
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
                    <div className="p-3 rounded-[16px] bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/60 dark:border-rose-500/20">
                      <div className="flex items-center gap-1 text-[11px] font-bold text-rose-700 dark:text-rose-300 mb-1">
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
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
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

export default WomenObligationsTab;
