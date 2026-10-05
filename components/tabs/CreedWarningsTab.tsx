import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  AlertTriangle, 
  ShieldAlert, 
  Flame, 
  BookOpen, 
  HelpCircle,
  Copy, 
  Check, 
  Share2, 
  Search, 
  Sparkles,
  ChevronDown,
  ShieldCheck,
  Zap,
  Info
} from 'lucide-react';
import { AppSearchBar } from '../ui/AppSearchBar';
import type { Settings } from '../../types';
import { M3_SPRINGS } from '../../utils/m3Motion';
import { triggerHaptic } from '../../utils/haptics';
import CardShareModal, { CardShareData } from '../share/CardShareModal';

interface CreedWarningsTabProps {
  onBack: () => void;
  settings: Settings;
}

interface WarningItem {
  id: string;
  category: 'major_shirk' | 'minor_shirk' | 'nullifiers' | 'words_danger';
  title: string;
  dangerLevel: 'major' | 'warning' | 'nullifier';
  evidence: string;
  evidenceSource: string;
  description: string;
  examples: string[];
  safeAlternative: string;
}

const CREED_WARNINGS_DATA: WarningItem[] = [
  // --- الشرك الأكبر المخرج من الملة ---
  {
    id: 'mj-1',
    category: 'major_shirk',
    title: 'دعاء غير الله والاستغاثة بالأموات والأولياء',
    dangerLevel: 'major',
    evidence: 'وَمَنْ أَضَلُّ مِمَّن يَدْعُو مِن دُونِ اللَّهِ مَن لَّا يَسْتَجِيبُ لَهُ إِلَىٰ يَوْمِ الْقِيَامَةِ وَهُمْ عَن دُعَائِهِمْ غَافِلُونَ',
    evidenceSource: 'سورة الأحقاف: ٥',
    description: 'الدعاء هو العبادة؛ وصرفه لغير الله كطلب المدد من الموتى أو أصحاب القبور أو الغائبين مما لا يقدر عليه إلا الله شرك أكبر محبط لجميع الأعمال.',
    examples: [
      'قول: (المدد يا فلان) أو (اشف مريضي يا سيدي فلان)',
      'سؤال الأموات تفريج الكربات أو طلب الذرية منهم',
      'الاعتقاد بأن الأولياء ينفعون أو يضرون بذواتهم بعد موتهم'
    ],
    safeAlternative: 'دعاء الله وحده لا شريك له باسمائه الحسنى وصفاته العلى: (يا حي يا قيوم برحمتك أستغيث).'
  },
  {
    id: 'mj-2',
    category: 'major_shirk',
    title: 'الذبح والنذر لغير الله عز وجل',
    dangerLevel: 'major',
    evidence: 'قُلْ إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلَّهِ رَبِّ الْعَالَمِينَ • لَعَنَ اللَّهُ مَنْ ذَبَحَ لِغَيْرِ اللَّهِ',
    evidenceSource: 'سورة الأنعام: ١٦٢، وصحيح مسلم',
    description: 'الذبح والنذر من أجلّ العبادات؛ فمن ذبح تقرباً لجن أو قبر أو عين ماء أو تعظيماً لغير الله فقد وقع في الشرك الأكبر المخرج من الملة.',
    examples: [
      'الذبح عند الأضرحة أو الأبنية الجديدة خشية أذى الجن',
      'النذر لولي أو قبر إن شفي المريض أو ولد له ولد'
    ],
    safeAlternative: 'الذبح لله وحده بنية العقيقة أو الأضحية أو الشكر، والنذر لله تبارك وتعالى.'
  },
  {
    id: 'mj-3',
    category: 'major_shirk',
    title: 'السحر والكهانة والعرافة وتصديقهم',
    dangerLevel: 'major',
    evidence: 'مَنْ أَتَى كَاهِنًا أَوْ عَرَّافًا فَصَدَّقَهُ بِمَا يَقُولُ، فَقَدْ كَفَرَ بِمَا أُنْزِلَ عَلَى مُحَمَّدٍ ﷺ',
    evidenceSource: 'رواه أبو داود والترمذي وصححه الألباني',
    description: 'السحر كفر بواح، والكهانة ادعاء لعلم الغيب الذي اختص الله به؛ وإتيان السحرة والمشعوذين وسؤالهم وتصديقهم يهدم التوحيد ويسلب الإيمان.',
    examples: [
      'الذهاب للمشعوذين لعمل الصرف والعطف (التفريق أو المحبة المحرمة)',
      'الاستعانة بالجن والشياطين لكشف المسروقات أو المغيبات'
    ],
    safeAlternative: 'الرقية الشرعية بالقرآن الكريم والأدعية النبوية المأثورة، والتوكل التام على الله.'
  },

  // --- الشرك الأصغر والرياء والذرائع ---
  {
    id: 'mn-1',
    category: 'minor_shirk',
    title: 'الرياء والسمعة في العمل الصالح',
    dangerLevel: 'warning',
    evidence: 'إِنَّ أَخْوَفَ مَا أَخَافُ عَلَيْكُمُ الشِّرْكُ الأَصْغَرُ: الرِّيَاءُ، يَقُولُ اللَّهُ يَوْمَ الْقِيَامَةِ: اذْهَبُوا إِلَى الَّذِينَ كُنْتُمْ تُرَاءُونَ فِي الدُّنْيَا',
    evidenceSource: 'رواه أحمد وصححه الألباني',
    description: 'الرياء هو تحسين العبادة ليراها الناس ويمدحوها؛ وهو محبط للعمل الذي قارنه ويجعل صاحبه أول من تسعر بهم النار يوم القيامة إن لم يتب.',
    examples: [
      'تطويل الصلاة وتحسين التلاوة فقط ليثني الحاضرون على خشوعه',
      'إعلان الصدقات رغبة في التصفيق والشهرة والمدح الدنيوي'
    ],
    safeAlternative: 'إخلاص النية لله وحده، وإخفاء صدقة السر، والتعوذ: (اللهم إني أعوذ بك أن أشرك بك وأنا أعلم، وأستغفرك لما لا أعلم).'
  },
  {
    id: 'mn-2',
    category: 'minor_shirk',
    title: 'الحلف بغير الله تعالى (بالنبي، بالأمانة، بالعيش والملح)',
    dangerLevel: 'warning',
    evidence: 'مَنْ حَلَفَ بِغَيْرِ اللَّهِ فَقَدْ أَشْرَكَ • أَلَا إِنَّ اللَّهَ يَنْهَاكُمْ أَنْ تَحْلِفُوا بِآبَائِكُمْ، مَنْ كَانَ حَالِفًا فَلْيَحْلِفْ بِاللَّهِ أَوْ لِيَصْمُتْ',
    evidenceSource: 'رواه الترمذي وصحيح البخاري ومسلم',
    description: 'اليمين تعظيم للمحلوف به، ولا يجوز تعظيم أحد كتعظيم الله؛ فالحلف بالنبي ﷺ أو الكعبة أو الشرف أو الآباء أو الأمانة من الشرك الأصغر.',
    examples: [
      'الحلف بـ (وحياة النبي)، (ورأس أبي)، (والأمانة)، (والنعمة)',
      'الحلف بـ (شرفي)، (وعرضي)، (وتربة فلان)'
    ],
    safeAlternative: 'الحلف بأسماء الله تعالى فقط: (والله، بالله، تالله، والذي نفسي بيده).'
  },
  {
    id: 'mn-3',
    category: 'minor_shirk',
    title: 'تعليق التمائم والخرزة الزرقاء وحذوة الفرس',
    dangerLevel: 'warning',
    evidence: 'مَنْ عَلَّقَ تَمِيمَةً فَقَدْ أَشْرَكَ • مَنْ عَلَّقَ شَيْئًا وُكِلَ إِلَيْهِ',
    evidenceSource: 'رواه أحمد والترمذي وصححه الألباني',
    description: 'اعتقاد أن خرزة أو خيطاً أو عين حاسود أو حذوة حصان تدفع العين أو تجلب الحظ شرك؛ فإن اعتقد أنها سبب فهو شرك أصغر، وإن اعتقد أنها تنفع بذاتها فهو أكبر.',
    examples: [
      'تعليق خرزة زرقاء أو كف في السيارة أو على الأطفال',
      'ربط خيوط صوفية في المعصم لدرء الألم أو الحسد'
    ],
    safeAlternative: 'قراءة المعوذتين وآية الكرسي وأذكار الصباح والمساء والنفث على الأهل والأولاد.'
  },
  {
    id: 'mn-4',
    category: 'minor_shirk',
    title: 'التطير والتشاؤم بالأيام أو الشهور أو الأرقام أو الأشخاص',
    dangerLevel: 'warning',
    evidence: 'الطِّيَرَةُ شِرْكٌ، الطِّيَرَةُ شِرْكٌ • لَا عَدْوَى وَلَا طِيَرَةَ وَلَا هَامَةَ وَلَا صَفَرَ',
    evidenceSource: 'رواه أبو داود والترمذي وصححه الألباني، ومتفق عليه',
    description: 'التشاؤم برؤية طائر أو شخص أو يوم كالأربعاء أو شهر صفر أو الرقم ١٣ محرم ينافي كمال التوحيد والتوكل على الله.',
    examples: [
      'الرجوع عن السفر أو التجارة بسبب رؤية غراب أو بومة أو شخص معين',
      'التشاؤم من الزواج في شهر معين كصفر أو شوال'
    ],
    safeAlternative: 'المضي في الأمر مع قول: (اللهم لا طير إلا طيرك، ولا خير إلا خيرك، ولا إله غيرك).'
  },

  // --- نواقض الإسلام العشرة ---
  {
    id: 'nl-1',
    category: 'nullifiers',
    title: 'الاستهزاء بشيء من دين الله أو ثوابه أو عقابه',
    dangerLevel: 'nullifier',
    evidence: 'قُلْ أَبِاللَّهِ وَآيَاتِهِ وَرَسُولِهِ كُنتُمْ تَسْتَهْزِئُونَ • لَا تَعْتَذِرُوا قَدْ كَفَرْتُم بَعْدَ إِيمَانِكُمْ',
    evidenceSource: 'سورة التوبة: ٦٥-٦٦',
    description: 'الاستهزاء بالقرآن، أو بالسنة، أو بالصلاة، أو بالحجاب، أو باللحية، أو بأي حكم شرعي ثابت مخرج من الملة بإجماع المسلمين ولو كان مازحاً.',
    examples: [
      'السخرية من أحكام الجنة والنار أو الملائكة في النكات والمقاطع',
      'الاستهزاء بشعائر الإسلام الظاهرة كالحجاب أو اللحية على سبيل الازدراء'
    ],
    safeAlternative: 'تعظيم شعائر الله: (ذلك ومن يعظم شعائر الله فإنها من تقوى القلوب).'
  },
  {
    id: 'nl-2',
    category: 'nullifiers',
    title: 'اعتقاد أن هدي غير الرسول أكمل أو أن حكم غيره أحسن',
    dangerLevel: 'nullifier',
    evidence: 'فَلَا وَرَبِّكَ لَا يُؤْمِنُونَ حَتَّىٰ يُحَكِّمُوكَ فِيمَا شَجَرَ بَيْنَهُمْ ثُمَّ لَا يَجِدُوا فِي أَنفُسِهِمْ حَرَجًا مِّمَّا قَضَيْتَ وَيُسَلِّمُوا تَسْلِيمًا',
    evidenceSource: 'سورة النساء: ٦٥',
    description: 'من اعتقد أن القوانين الوضعية أفضل من شرع الله، أو أن الحدود الشرعية (كالسرقة أو القصاص) قاسية ولا تناسب العصر، فقد نقض إسلامه.',
    examples: [
      'القول بأن الشريعة الإسلامية متخلفة ولا تواكب الحداثة',
      'تفضيل الأحكام البشرية على أحكام كتاب الله وسنة رسوله'
    ],
    safeAlternative: 'اليقين المطلق بأن حكم الله هو أعدل الأحكام وأصلحها لكل زمان ومكان.'
  },

  // --- ألفاظ خطيرة تمس التوحيد ---
  {
    id: 'wd-1',
    category: 'words_danger',
    title: 'قول: (ما شاء الله وشئت) أو (لولا الله وأنت)',
    dangerLevel: 'warning',
    evidence: 'أَجَعَلْتَنِي لِلَّهِ نِدًّا؟! بَلْ: مَا شَاءَ اللَّهُ وَحْدَهُ',
    evidenceSource: 'رواه أحمد والنسائي وصححه الألباني',
    description: 'حرف الواو يقتضي التسوية والمشاركة؛ فلا يجوز مساواة مشيئة المخلوق بمشيئة الخالق حتى لفظاً.',
    examples: [
      'قول: (ما لي إلا الله وأنت) أو (لولا الطبيب لمت)',
      'قول: (توكلت على الله وعليك)'
    ],
    safeAlternative: 'استعمال كلمة (ثم) التي تفيد الترتيب: (ما شاء الله ثم شئت)، (لولا الله ثم جهود الطبيب).'
  },
  {
    id: 'wd-2',
    category: 'words_danger',
    title: 'سب الدهر أو الريح أو الحر والبرد أو المرض',
    dangerLevel: 'warning',
    evidence: 'قَالَ اللَّهُ تَعَالَى: يُؤْذِينِي ابْنُ آدَمَ، يَسُبُّ الدَّهْرَ وَأَنَا الدَّهْرُ، بِيَدِي الأَمْرُ أُقَلِّبُ اللَّيْلَ وَالنَّهَارَ',
    evidenceSource: 'صحيح البخاري ومسلم',
    description: 'الدهر والرياح والأيام مسخرة بأمر الله ومدبرة بحكمته؛ فسبها في الحقيقة اعتراض على من خلقها وسيرها.',
    examples: [
      'سب الزمان أو اليوم الأسود أو حظي الرديء',
      'لعن الحر الشديد أو الرياح العاصفة أو الحمى'
    ],
    safeAlternative: 'سؤال الله خيرها وخير ما أرسلت به، والتعوذ بالله من شرها، والصبر والاحتساب.'
  },
  {
    id: 'wd-3',
    category: 'words_danger',
    title: 'قراءة الأبراج الفلكية وحظك اليوم والتنجيم',
    dangerLevel: 'warning',
    evidence: 'مَنِ اقْتَبَسَ عِلْمًا مِنَ النُّجُومِ، اقْتَبَسَ شُعْبَةً مِنَ السِّحْرِ زَادَ مَا زَادَ',
    evidenceSource: 'رواه أبو داود وصححه الألباني',
    description: 'ربط حوادث الأرض وطبائع البشر وحظوظهم بحركة النجوم والأبراج ادعاء للغيب وكهانة مقنعة، ولا يجوز قراءتها حتى للتسلية.',
    examples: [
      'متابعة توقعات برج الحمل أو الجدي في الزواج والمال والنجاح',
      'تصديق أن صفات الشخص كالعصبية أو الطيبة سببها البرج الفلكي'
    ],
    safeAlternative: 'الإيمان بالقضاء والقدر، واستخارة الله في الأمور، واليقين بأن الغيب لله وحده.'
  }
];

export const CreedWarningsTab: React.FC<CreedWarningsTabProps> = ({ onBack, settings }) => {
  const isEnglish = settings?.language === 'en';
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'major_shirk' | 'minor_shirk' | 'nullifiers' | 'words_danger'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>('mj-1');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareCardData, setShareCardData] = useState<CardShareData | null>(null);
  const [isCardShareOpen, setIsCardShareOpen] = useState(false);

  const filteredItems = useMemo(() => {
    return CREED_WARNINGS_DATA.filter(item => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery = !q || 
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.safeAlternative.toLowerCase().includes(q) ||
        item.examples.some(e => e.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const handleCopy = (item: WarningItem, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('light');
    const text = `⚠️ ${item.title}\n\nالدليل الشرعي:\n"${item.evidence}" [${item.evidenceSource}]\n\nالبيان والتوضيح:\n${item.description}\n\nأمثلة شائعة يجب الحذر منها:\n${item.examples.map(ex => `• ${ex}`).join('\n')}\n\nالمخرج الشرعي الصحيح:\n✅ ${item.safeAlternative}\n\nتطبيق أجر - حصن العقيدة الإسلامية`;
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleShareCard = (item: WarningItem, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('selection');
    setShareCardData({
      type: 'warning',
      title: item.title,
      subtitle: isEnglish ? 'Creed Safeguard & Doctrinal Warning' : 'حماية التوحيد وصيانة العقيدة',
      content: item.evidence,
      translation: `${isEnglish ? 'Explanation' : 'البيان والتوضيح'}:\n${item.description}\n\n✅ ${isEnglish ? 'Proper Guidance' : 'البديل والمنهج الشرعي'}:\n${item.safeAlternative}`,
      source: item.evidenceSource,
      badge: item.dangerLevel === 'nullifier' 
        ? (isEnglish ? 'Nullifier of Islam' : 'ناقض للإسلام') 
        : item.dangerLevel === 'major' 
          ? (isEnglish ? 'Major Shirk' : 'شرك أكبر') 
          : (isEnglish ? 'Creed Warning' : 'تحذير عقدي'),
    });
    setIsCardShareOpen(true);
  };

  return (
    <div className="w-full min-h-screen pb-28 pt-2 px-3.5 sm:px-6 max-w-3xl mx-auto flex flex-col gap-3 select-none text-start font-sans" dir={isEnglish ? 'ltr' : 'rtl'}>
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3 pt-2 pb-1 border-b border-slate-200/60 dark:border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.07] dark:hover:bg-white/[0.14] flex items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0"
          >
            <ArrowRight className="w-4 h-4 text-slate-700 dark:text-slate-200 rtl:rotate-0 ltr:rotate-180" />
          </button>
          <div>
            <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-500" />
              <span>{isEnglish ? 'Creed Safeguards & Warnings' : 'تحذيرات عقائدية'}</span>
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              {isEnglish ? 'Guarding pure Monotheism against shirk, innovations & dangerous speech' : 'حماية التوحيد وصيانة العقيدة من الشركيات والبدع والألفاظ المنهي عنها'}
            </p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="pt-1">
        <AppSearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={isEnglish ? 'Search creed warnings, shirk, innovations...' : 'ابحث في التحذيرات العقدية، الشركيات، والبدع...'}
          size="sm"
          themeStyle={settings.appStyle}
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
        {[
          { id: 'all', label: isEnglish ? 'All' : 'جميع التحذيرات' },
          { id: 'major_shirk', label: isEnglish ? 'Major Shirk' : 'الشرك الأكبر 🛑' },
          { id: 'minor_shirk', label: isEnglish ? 'Minor Shirk' : 'الشرك الأصغر ⚠️' },
          { id: 'nullifiers', label: isEnglish ? 'Nullifiers of Islam' : 'نواقض الإيمان ⚡' },
          { id: 'words_danger', label: isEnglish ? 'Dangerous Words' : 'ألفاظ تمس العقيدة 💬' },
        ].map(tab => {
          const isActive = selectedCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                triggerHaptic('selection');
                setSelectedCategory(tab.id as any);
              }}
              className={`h-8 px-3 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 border active:scale-95 ${
                isActive
                  ? 'bg-amber-600 dark:bg-amber-500 text-white border-transparent shadow-2xs'
                  : 'bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 border-slate-200/60 dark:border-white/[0.04]'
              }`}
            >
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Accordion Cards */}
      <div className="space-y-2.5 mt-1">
        {filteredItems.map(item => {
          const isExpanded = expandedId === item.id;
          const isMajor = item.dangerLevel === 'major' || item.dangerLevel === 'nullifier';

          return (
            <motion.div
              key={item.id}
              layout
              className="rounded-[22px] border border-slate-200/70 dark:border-white/[0.06] bg-white/80 dark:bg-[#181a20]/80 backdrop-blur-xl overflow-hidden shadow-2xs transition-all"
            >
              {/* Card Header */}
              <div 
                onClick={() => {
                  triggerHaptic('light');
                  setExpandedId(isExpanded ? null : item.id);
                }}
                className="p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/50 dark:hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className={`w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 shadow-2xs ${
                    isMajor
                      ? 'bg-rose-500/10 dark:bg-rose-400/15 text-rose-600 dark:text-rose-400' 
                      : 'bg-amber-500/10 dark:bg-amber-400/15 text-amber-600 dark:text-amber-400'
                  }`}>
                    {isMajor ? <Flame className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                  </div>

                  <div className="min-w-0 flex-1 text-start">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[13.5px] sm:text-[14.5px] font-bold text-slate-900 dark:text-slate-100 leading-tight">
                        {item.title}
                      </h3>
                      <span className={`text-[10px] font-bold px-2 py-0.2 rounded-full shrink-0 ${
                        isMajor
                          ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
                          : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                      }`}>
                        {item.dangerLevel === 'nullifier' ? 'ناقض للإسلام' : item.dangerLevel === 'major' ? 'شرك أكبر' : 'تحذير شديد'}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-normal break-words mt-0.5 block">
                      {item.description}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => handleShareCard(item, e)}
                    className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition-colors cursor-pointer"
                    title={isEnglish ? 'Share as Islamic Card' : 'مشاركة كبطاقة مصممة'}
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleCopy(item, e)}
                    className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition-colors"
                    title="نسخ المحتوى"
                  >
                    {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <motion.div
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={M3_SPRINGS.expressiveTouch}
                  >
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </motion.div>
                </div>
              </div>

              {/* Card Body */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={M3_SPRINGS.expressiveSpatial}
                    className="px-4 pb-4 pt-1 border-t border-slate-100 dark:border-white/[0.04] space-y-3"
                  >
                    {/* Quran / Hadith Evidence Quote */}
                    <div className="p-3 rounded-[16px] bg-slate-50 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.05]">
                      <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400 mb-1 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        <span>الدليل الشرعي من القرآن أو الحديث الشريف:</span>
                      </div>
                      <p className="text-[13px] font-amiri font-bold text-slate-800 dark:text-slate-200 leading-relaxed">
                        "{item.evidence}"
                      </p>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block mt-1">
                        — {item.evidenceSource}
                      </span>
                    </div>

                    {/* Explanation */}
                    <div>
                      <h4 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
                        بيان الخطورة العقدية:
                      </h4>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    {/* Examples */}
                    <div>
                      <h4 className="text-[11px] font-bold text-rose-600 dark:text-rose-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>أمثلة وتصرفات شائعة يجب الحذر منها:</span>
                      </h4>
                      <div className="space-y-1.5">
                        {item.examples.map((ex, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-xs text-slate-800 dark:text-slate-200">
                            <span className="text-rose-500 shrink-0 font-bold">✕</span>
                            <span>{ex}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Safe Alternative */}
                    <div className="p-2.5 rounded-[14px] bg-emerald-500/10 dark:bg-emerald-400/10 border border-emerald-500/20 text-emerald-900 dark:text-emerald-300">
                      <span className="text-[10.5px] font-bold block mb-0.5">
                        ✅ المنهج والبديل الشرعي الصحيح:
                      </span>
                      <p className="text-xs leading-relaxed">
                        {item.safeAlternative}
                      </p>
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

export default CreedWarningsTab;
