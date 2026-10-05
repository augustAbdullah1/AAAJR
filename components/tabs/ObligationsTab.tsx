import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  Users, 
  UserCheck, 
  Heart, 
  ShieldCheck, 
  BookOpen, 
  CheckCircle2, 
  Sparkles, 
  AlertTriangle, 
  HelpCircle,
  Copy, 
  Check, 
  Share2, 
  Search, 
  Award,
  ChevronDown
} from 'lucide-react';
import type { Settings } from '../../types';
import { M3_SPRINGS } from '../../utils/m3Motion';
import { triggerHaptic } from '../../utils/haptics';
import CardShareModal, { CardShareData } from '../share/CardShareModal';

interface ObligationsTabProps {
  onBack: () => void;
  settings: Settings;
}

interface ObligationItem {
  id: string;
  title: string;
  titleEn: string;
  target: 'shared' | 'men' | 'women';
  importance: 'fard_ayn' | 'duty' | 'etiquette';
  evidence: string;
  evidenceSource: string;
  explanation: string;
  rulings: string[];
}

const OBLIGATIONS_DATA: ObligationItem[] = [
  // --- فرائض مشتركة بين الرجل والمرأة ---
  {
    id: 'sh-1',
    title: 'أركان الإسلام الخمسة',
    titleEn: 'Five Pillars of Islam',
    target: 'shared',
    importance: 'fard_ayn',
    evidence: 'بُنِيَ الإِسْلامُ عَلَى خَمْسٍ: شَهَادَةِ أَنْ لا إِلَهَ إِلا اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، وَإِقَامِ الصَّلاةِ، وَإِيتَاءِ الزَّكَاةِ، وَحَجِّ الْبَيْتِ، وَصَوْمِ رَمَضَانَ',
    evidenceSource: 'متفق عليه عن ابن عمر رضي الله عنهما',
    explanation: 'هي أساس الدين وقوامه، لا يصح إسلام عبد ولا يستقيم دينه إلا بتحقيق الشهادتين، وإقامة الصلوات الخمس في أوقاتها، وإيتاء الزكاة لمستحقيها، وصيام رمضان، وحج بيت الله الحرام لمن استطاع إليه سبيلاً.',
    rulings: [
      'وجوب الشهادتين والاعتقاد الجازم بمدلولهما',
      'إقامة الصلاة بشروطها وأركانها وطمأنينتها وعدم تأخيرها عن وقتها',
      'إخراج الزكاة الواجبة عند بلوغ النصاب وحولان الحول',
      'صيام شهر رمضان إيماناً واحتساباً',
      'الحج مرة واحدة في العمر على المستطيع مالياً وبدنياً'
    ]
  },
  {
    id: 'sh-2',
    title: 'بر الوالدين وحرمة العقوق',
    titleEn: 'Honoring Parents & Filial Piety',
    target: 'shared',
    importance: 'fard_ayn',
    evidence: 'وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَانًا ۚ إِمَّا يَبْلُغَنَّ عِندَكَ الْكِبَرَ أَحَدُهُمَا أَوْ كِلَاهُمَا فَلَا تَقُل لَّهُمَا أُفٍّ وَلَا تَنْهَرْهُمَا وَقُل لَّهُمَا قَوْلًا كَرِيمًا',
    evidenceSource: 'سورة الإسراء: ٢٣',
    explanation: 'قرن الله حقهما بحقه في مواضع عدة في القرآن؛ وطاعتهما واجبة بالمعروف، وعقوقهما من أكبر الكبائر المهلكة للعبد في الدنيا والآخرة.',
    rulings: [
      'طاعتهما في غير معصية الخالق',
      'التلطف في خطابهما وتجنب إبداء التضجر حتى بكلمة (أف)',
      'الإنفاق عليهما عند حاجتهما والدعاء والاستغفار لهما حيين وميتين',
      'صلة الرحم التي لا توصل إلا بهما وإكرام صديقهما'
    ]
  },
  {
    id: 'sh-3',
    title: 'طلب العلم الشرعي الواجب (فرض عين)',
    titleEn: 'Seeking Essential Religious Knowledge',
    target: 'shared',
    importance: 'fard_ayn',
    evidence: 'طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ',
    evidenceSource: 'رواه ابن ماجه وصححه الألباني',
    explanation: 'يتعين على كل مسلم ومسلمة تعلم ما لا يسع المسلم جهله؛ كأحكام الطهارة، وكيفية الصلاة، ومفطرات الصيام، والتوحيد وأركان الإيمان، وما يحرم عليه من الأقوال والأفعال.',
    rulings: [
      'معرفة التوحيد الخالص ونواقض الإسلام والشركيات',
      'تعلم كيفية أداء الصلاة والوضوء والغسل',
      'تعلم أحكام المعاملات للمشتغل بالتجارة والبيع'
    ]
  },
  {
    id: 'sh-4',
    title: 'حفظ اللسان والسمع والبصر والفرج',
    titleEn: 'Guarding Tongue, Sight, Hearing & Chastity',
    target: 'shared',
    importance: 'fard_ayn',
    evidence: 'إِنَّ السَّمْعَ وَالْبَصَرَ وَالْفُؤَادَ كُلُّ أُولَٰئِكَ كَانَ عَنْهُ مَسْئُولًا • قُل لِّلْمُؤْمِنِينَ يَغُضُّوا مِنْ أَبْصَارِهِمْ وَيَحْفَظُوا فُرُوجَهُمْ',
    evidenceSource: 'سورة الإسراء: ٣٦، والنور: ٣٠',
    explanation: 'الجوارح أمانة يسأل العبد عنها، وحفظها عن المحرمات كالغيبة والنميمة والكذب والنظر المحرم والزنا والفواحش من أوجب الواجبات.',
    rulings: [
      'اجتناب الغيبة والنميمة وقذف المحصنات',
      'غض البصر عن المحارم وعورات الناس',
      'العفة والابتعاد عن كل ذريعة تقرب إلى الفاحشة'
    ]
  },
  {
    id: 'sh-5',
    title: 'صلة الأرحام وحرمة القطيعة',
    titleEn: 'Maintaining Kinship Ties',
    target: 'shared',
    importance: 'duty',
    evidence: 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَصِلْ رَحِمَهُ',
    evidenceSource: 'صحيح البخاري ومسلم',
    explanation: 'الرحم معلقة بالعرش تقول: من وصلني وصله الله، ومن قطعني قطعه الله. وصلة القريب واجبة بالزيارة والإحسان والاتصال والمواساة بالمال إن كان محتاجاً.',
    rulings: [
      'تجنب قطيعة الرحم فإنها سبب للعنة وحرمان دخول الجنة مع السابقين',
      'الصلة تكون بالمودة، وتفقد الأحوال، والمعونة في النوائب',
      'الواصل الحقيقي هو من إذا قطعت رحمه وصلها'
    ]
  },

  // --- فرائض وواجبات خاصة بالرجل ---
  {
    id: 'men-1',
    title: 'صلاة الجماعة في المسجد وصلاة الجمعة',
    titleEn: 'Congregational Prayer & Jumuah for Men',
    target: 'men',
    importance: 'fard_ayn',
    evidence: 'مَنْ سَمِعَ النِّدَاءَ فَلَمْ يَأْتِهِ، فَلا صَلاةَ لَهُ إِلا مِنْ عُذْرٍ • وَارْكَعُوا مَعَ الرَّاكِعِينَ',
    evidenceSource: 'رواه ابن ماجه والدارقطني وصححه الألباني',
    explanation: 'صلاة الجماعة في بيوت الله واجبة على الرجال القادرين غير المعذورين؛ وصلاة الجمعة فريضة مستقلة يأثم من تركها تهاوناً ويطبع على قلبه بعد ثلاث جمع.',
    rulings: [
      'وجوب إجابة النداء في المسجد لمن سمعه من الرجال الأصحاء',
      'صلاة الجمعة فرض عين على كل رجل مسلم حر بالغ مقيم',
      'لا تسقط إلا بعذر شرعي كمرض شديد أو مطر يبل الثياب أو خوف محقق'
    ]
  },
  {
    id: 'men-2',
    title: 'القوامة والنفقة الواجبة على الأهل',
    titleEn: 'Financial Maintenance & Guardianship',
    target: 'men',
    importance: 'fard_ayn',
    evidence: 'الرِّجَالُ قَوَّامُونَ عَلَى النِّسَاءِ بِمَا فَضَّلَ اللَّهُ بَعْضَهُمْ عَلَىٰ بَعْضٍ وَبِمَا أَنفَقُوا مِنْ أَمْوَالِهِمْ',
    evidenceSource: 'سورة النساء: ٣٤',
    explanation: 'القوامة مسؤولية وتكليف ورعاية لا تسلط وجبروت؛ وتلزم الزوج النفقة على زوجته وأولاده بالمعروف من طعام وكسوة ومسكن ملائم وعلاج وفق قدرته وسعته.',
    rulings: [
      'وجوب النفقة وتوفير المسكن المستقل اللائق وحفظ كرامة الزوجة',
      'كفى بالمرء إثماً أن يضيع من يقوت',
      'القوامة تقتضي حماية الأسرة من المحرمات وأمرهم بالمعروف والصلوات'
    ]
  },
  {
    id: 'men-3',
    title: 'حسن المعاشرة وإكرام الزوجة والرفق',
    titleEn: 'Noble Character & Kindness to Wife',
    target: 'men',
    importance: 'duty',
    evidence: 'وَعَاشِرُوهُنَّ بِالْمَعْرُوفِ • خَيْرُكُمْ خَيْرُكُمْ لِأَهْلِهِ وَأَنَا خَيْرُكُمْ لِأَهْلِي',
    evidenceSource: 'سورة النساء: ١٩، والترمذي وصححه الألباني',
    explanation: 'واجب على الزوج حسن الخلق مع أهله، والصبر على أخطائهن، والممازحة والرفق، وتجنب الضرب المبرح أو الإهانة والسب والتقبيح.',
    rulings: [
      'حرمة ظلم الزوجة أو أخذ مالها بغير طيب نفس منها',
      'حرمة الهجر في المضجع إلا لسبب شرعي مسوغ مع الرفق',
      'معاملتها بالعدل التام إن كان معددًا'
    ]
  },
  {
    id: 'men-4',
    title: 'ستر العورة وتحريم الذهب والحرير',
    titleEn: 'Covering Awrah & Prohibition of Gold/Silk',
    target: 'men',
    importance: 'fard_ayn',
    evidence: 'حُرِّمَ لِبَاسُ الْحَرِيرِ وَالذَّهَبِ عَلَى ذُكُورِ أُمَّتِي، وَأُحِلَّ لِإِنَاثِهِمْ',
    evidenceSource: 'رواه الترمذي والنسائي وصححه الألباني',
    explanation: 'عورة الرجل أمام غير الزوجة من السرة إلى الركبة وجوباً، ويحرم على رجال الأمة لبس الذهب أو الخواتم الذهبية ولبس الحرير الطبيعي الخالص تشبهاً بالنساء أو ترفاً.',
    rulings: [
      'ستر ما بين السرة والركبة في الصلاة وأمام الناس',
      'حرمة لبس سلاسل الذهب أو الخواتم الذهبية للرجال',
      'جواز خاتم الفضة وساعة الفضة والمطلي دون أصل الذهب'
    ]
  },

  // --- فرائض وواجبات خاصة بالمرأة ---
  {
    id: 'wm-1',
    title: 'الحجاب الشرعي الساتر الكامل',
    titleEn: 'The Proper Islamic Hijab',
    target: 'women',
    importance: 'fard_ayn',
    evidence: 'يَا أَيُّهَا النَّبِيُّ قُل لِّأَزْوَاجِكَ وَبَنَاتِكَ وَنِسَاءِ الْمُؤْمِنِينَ يُدْنِينَ عَلَيْهِنَّ مِن جَلَابِيبِهِنَّ ۚ ذَٰلِكَ أَدْنَىٰ أَن يُعْرَفْنَ فَلَا يُؤْذَيْنَ',
    evidenceSource: 'سورة الأحزاب: ٥٩',
    explanation: 'الحجاب فريضة قرآنية محكمة لصون عفاف المرأة وحيائها وطهارتها؛ وشروطه: أن يستوعب البدن، ولا يكون زينة في نفسه، ويكون صفيقاً لا يشف، وفضفاضاً لا يصف، ولا يعطر.',
    rulings: [
      'تغطية الرأس والنحر وجميع الجسد أمام الأجانب غير المحارم',
      'ألا يكون الثوب شفافاً يظهر ما تحته ولا ضيقاً يحدد تضاريس الجسد',
      'تجنب الخروج بالطيب والعطور أمام الرجال لقوله ﷺ: (إذا استعطرت المرأة فمرت على قوم ليجدوا ريحها فهي كذا وكذا)'
    ]
  },
  {
    id: 'wm-2',
    title: 'طاعة الزوج في غير معصية وحفظ بيته',
    titleEn: 'Obedience to Husband in Righteousness',
    target: 'women',
    importance: 'fard_ayn',
    evidence: 'إِذَا صَلَّتْ الْمَرْأَةُ خَمْسَهَا، وَصَامَتْ شَهْرَهَا، وَحَصَّنَتْ فَرْجَهَا، وَأَطَاعَتْ بَعْلَهَا؛ دَخَلَتْ مِنْ أَيِّ أَبْوَابِ الْجَنَّةِ شَاءَتْ',
    evidenceSource: 'رواه ابن حبان وصححه الألباني',
    explanation: 'حق الزوج على زوجته عظيم؛ وطاعته في المعروف وقضاء حاجته وحفظه في نفسه وماله وعرضه من أسباب الفوز برضوان الله والجنة.',
    rulings: [
      'طاعته في غير ما حرم الله؛ فلا طاعة لمخلوق في معصية الخالق',
      'حفظ سره وماله وعدم إدخال بيته من يكره',
      'إجابة دعوته للفراش بالمعروف وعدم الامتناع بغير عذر صحي'
    ]
  },
  {
    id: 'wm-3',
    title: 'أحكام طهارة الحيض والنفاس وقضاء الصوم',
    titleEn: 'Purity from Menstruation & Postnatal Care',
    target: 'women',
    importance: 'fard_ayn',
    evidence: 'كَانَ يُصِيبُنَا ذَلِكَ، فَنُؤْمَرُ بِقَضَاءِ الصَّوْمِ، وَلا نُؤْمَرُ بِقَضَاءِ الصَّلاةِ',
    evidenceSource: 'صحيح مسلم عن أم المؤمنين عائشة رضي الله عنها',
    explanation: 'يسقط عن الحائض والنفساء أداء الصلاة فلا تصلي ولا تقضي، ويحرم عليها الصيام وتلزمهما قضاء أيام الصوم بعد رمضان، ويجب الغسل التام بمجرد انقطاع الدم ورؤية القصة البيضاء أو الجفاف.',
    rulings: [
      'يحرم على الحائض الصلاة ومس المصحف والطواف والصيام والجماع',
      'وجوب الغسل عند الطهر وقضاء ما فات من صيام رمضان',
      'الصلاة لا تقضى رحمة من الله وتخفيفاً لكثرة مشقتها'
    ]
  },
  {
    id: 'wm-4',
    title: 'القرار في البيت وتجنب التبرج والخضوع بالقول',
    titleEn: 'Decorum, Modesty & Speech Guarding',
    target: 'women',
    importance: 'duty',
    evidence: 'وَقَرْنَ فِي بُيُوتِكُنَّ وَلَا تَبَرَّجْنَ تَبَرُّجَ الْجَاهِلِيَّةِ الْأُولَىٰ ۖ وَأَقِمْنَ الصَّلَاةَ وَآتِينَ الزَّكَاةَ • فَلَا تَخْضَعْنَ بِالْقَوْلِ فَيَطْمَعَ الَّذِي فِي قَلْبِهِ مَرَضٌ',
    evidenceSource: 'سورة الأحزاب: ٣٢-٣٣',
    explanation: 'صون المرأة من مواطن الفتنة يقتضي عدم الخضوع وتليين الصوت عند الحديث لحاجة مع الرجال الأجانب، وملازمة الحياء والوقار.',
    rulings: [
      'التحدث مع الأجانب عند الحاجة بجدية دون لين أو خضوع يثير الشبهات',
      'اجتناب التبرج وإظهار مفاتن الشعر أو الحلي في المجامع العامة',
      'الخروج باللباس الساتر الوقور'
    ]
  }
];

export const ObligationsTab: React.FC<ObligationsTabProps> = ({ onBack, settings }) => {
  const isEnglish = settings?.language === 'en';
  const [selectedTarget, setSelectedTarget] = useState<'all' | 'shared' | 'men' | 'women'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>('sh-1');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareCardData, setShareCardData] = useState<CardShareData | null>(null);
  const [isCardShareOpen, setIsCardShareOpen] = useState(false);

  const filteredItems = useMemo(() => {
    return OBLIGATIONS_DATA.filter(item => {
      const matchesTarget = selectedTarget === 'all' || item.target === selectedTarget;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery = !q || 
        item.title.toLowerCase().includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.rulings.some(r => r.toLowerCase().includes(q));
      return matchesTarget && matchesQuery;
    });
  }, [selectedTarget, searchQuery]);

  const handleCopy = (item: ObligationItem, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('light');
    const text = `${item.title}\n\nالدليل:\n"${item.evidence}" [${item.evidenceSource}]\n\nالشرح:\n${item.explanation}\n\nأبرز الأحكام والواجبات:\n${item.rulings.map(r => `• ${r}`).join('\n')}\n\nتطبيق أجر - دليلك الإيماني`;
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleShareCard = (item: ObligationItem, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('selection');
    setShareCardData({
      type: 'obligation',
      title: item.title,
      subtitle: item.target === 'shared' 
        ? (isEnglish ? 'Duty on Muslim Men & Women' : 'واجب شرعي مشترك للرجل والمرأة')
        : item.target === 'men' 
          ? (isEnglish ? 'Duty on Muslim Men' : 'خاص بواجبات الرجل المسلم')
          : (isEnglish ? 'Duty on Muslim Women' : 'خاص بواجبات المرأة المسلمة'),
      content: item.evidence,
      translation: `${isEnglish ? 'Explanation & Core Rulings' : 'البيان والأحكام المقررة'}:\n${item.explanation}\n\n${item.rulings.map(r => `• ${r}`).join('\n')}`,
      source: item.evidenceSource,
      badge: item.importance === 'fard_ayn' ? (isEnglish ? 'Fardh Ayn' : 'فرض عين') : (isEnglish ? 'Obligatory Duty' : 'واجب شرعي'),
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
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>{isEnglish ? 'Obligations & Rulings' : 'فرائض على الرجل والمرأة'}</span>
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              {isEnglish ? 'Essential Islamic duties and rulings for every Muslim' : 'الواجبات والأحكام الشرعية المقررة في الكتاب والسنة النبوية'}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
        {[
          { id: 'all', label: isEnglish ? 'All' : 'جميع الفرائض', icon: BookOpen },
          { id: 'shared', label: isEnglish ? 'Shared Duties' : 'مشتركة بينهما ⚖️', icon: Users },
          { id: 'men', label: isEnglish ? 'Duties of Men' : 'خاصة بالرجل 👨', icon: UserCheck },
          { id: 'women', label: isEnglish ? 'Duties of Women' : 'خاصة بالمرأة 🧕', icon: Heart },
        ].map(tab => {
          const isActive = selectedTarget === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                triggerHaptic('selection');
                setSelectedTarget(tab.id as any);
              }}
              className={`h-8 px-3 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 border active:scale-95 ${
                isActive
                  ? 'bg-emerald-600 dark:bg-emerald-500 text-white border-transparent shadow-2xs'
                  : 'bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 border-slate-200/60 dark:border-white/[0.04]'
              }`}
            >
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Accordion List */}
      <div className="space-y-2.5 mt-1">
        {filteredItems.map(item => {
          const isExpanded = expandedId === item.id;
          const isShared = item.target === 'shared';
          const isMen = item.target === 'men';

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
                    isShared 
                      ? 'bg-blue-500/10 dark:bg-blue-400/15 text-blue-600 dark:text-blue-400' 
                      : isMen 
                        ? 'bg-emerald-500/10 dark:bg-emerald-400/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-rose-500/10 dark:bg-rose-400/15 text-rose-600 dark:text-rose-400'
                  }`}>
                    {isShared ? <Users className="w-5 h-5" /> : isMen ? <UserCheck className="w-5 h-5" /> : <Heart className="w-5 h-5" />}
                  </div>

                  <div className="min-w-0 flex-1 text-start">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[13.5px] sm:text-[14.5px] font-bold text-slate-900 dark:text-slate-100 leading-tight">
                        {item.title}
                      </h3>
                      <span className={`text-[10px] font-bold px-2 py-0.2 rounded-full shrink-0 ${
                        item.importance === 'fard_ayn'
                          ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
                          : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      }`}>
                        {item.importance === 'fard_ayn' ? 'فرض عين' : 'واجب شرعي'}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-normal break-words mt-0.5 block">
                      {isShared ? 'مشترك للرجل والمرأة' : isMen ? 'واجب على كل رجل مسلم' : 'واجب على كل امرأة مسلمة'}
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
                      <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mb-1 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        <span>الدليل الشرعي من الكتاب أو السنة:</span>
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
                        بيان الحكم وأهميته:
                      </h4>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {item.explanation}
                      </p>
                    </div>

                    {/* Bullet Points */}
                    <div>
                      <h4 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                        أبرز ما يلزم المسلم في هذا الباب:
                      </h4>
                      <div className="space-y-1.5">
                        {item.rulings.map((ruling, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-xs text-slate-800 dark:text-slate-200">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{ruling}</span>
                          </div>
                        ))}
                      </div>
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

export default ObligationsTab;
