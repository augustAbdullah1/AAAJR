import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  X, 
  BookOpen, 
  Heart, 
  Sparkles, 
  Compass, 
  Volume2, 
  Copy, 
  Check, 
  Share2, 
  ExternalLink, 
  Filter, 
  BookMarked, 
  ArrowUpRight, 
  Layers, 
  Flame,
  ArrowRight,
  TrendingUp,
  MapPin,
  Moon,
  RefreshCw,
  ArrowDown,
  CheckCircle2,
  SlidersHorizontal
} from 'lucide-react';
import type { Settings, Profile, Tab } from '../../types';
import { useNumberFormatter, toArabicNumerals } from '../../translations';
import { triggerHaptic } from '../../utils/haptics';
import { M3_SPRINGS } from '../../utils/m3Motion';
import { RamadanM3Card } from './home/RamadanM3Card';
import { NearestMosqueM3Card } from './home/NearestMosqueM3Card';
import { DailyInspirationM3Card } from './home/DailyInspirationM3Card';
import { AppSearchBar } from '../ui/AppSearchBar';
import type { City } from './home/CityPickerM3Sheet';
import { SURAHS_114_LIST, matchesSurahQuery, normalizeArabicText } from '../../utils/arabicUtils';

interface ExploreSearchTabProps {
  onBack?: () => void;
  settings: Settings;
  setSettings?: React.Dispatch<React.SetStateAction<Settings>>;
  profile?: Profile;
  setProfile?: React.Dispatch<React.SetStateAction<Profile>>;
  onNavigate: (tab: Tab, params?: any) => void;
  onOpenView?: (view: string) => void;
}

type SearchCategory = 'all' | 'quran' | 'hadith' | 'duas' | 'topics';

interface SearchResultItem {
  id: string;
  type: 'quran' | 'hadith' | 'dua' | 'topic';
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  content: string;
  reference?: string;
  surahNumber?: number;
  ayahNumber?: number;
  category?: string;
  onClick: () => void;
}

// Curated Quranic Key Verses & Surahs database for instant instant lookup
const QURAN_DATABASE = [
  {
    id: 'q-1',
    surahNumber: 1,
    ayahNumber: 1,
    title: 'سورة الفاتحة',
    titleEn: 'Surah Al-Fatihah',
    subtitle: 'أم الكتاب والسبع المثاني',
    subtitleEn: 'The Opening • 7 Verses',
    content: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ • الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ • الرَّحْمَٰنِ الرَّحِيمِ • مَالِكِ يَوْمِ الدِّينِ • إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ • اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',
    reference: 'سورة الفاتحة [1-7]'
  },
  {
    id: 'q-2-255',
    surahNumber: 2,
    ayahNumber: 255,
    title: 'آية الكرسي',
    titleEn: 'Ayat Al-Kursi',
    subtitle: 'أعظم آية في كتاب الله',
    subtitleEn: 'The Throne Verse • Surah Al-Baqarah',
    content: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ',
    reference: 'سورة البقرة [255]'
  },
  {
    id: 'q-18',
    surahNumber: 18,
    ayahNumber: 1,
    title: 'سورة الكهف',
    titleEn: 'Surah Al-Kahf',
    subtitle: 'نور ما بين الجمعتين وعصمة من الدجال',
    subtitleEn: 'The Cave • 110 Verses',
    content: 'الْحَمْدُ لِلَّهِ الَّذِي أَنْزَلَ عَلَىٰ عَبْدِهِ الْكِتَابَ وَلَمْ يَجْعَلْ لَهُ عِوَجًا ۜ قَيِّمًا لِيُنْذِرَ بَأْسًا شَدِيدًا مِنْ لَدُنْهُ وَيُبَشِّرَ الْمُؤْمِنِينَ الَّذِينَ يَعْمَلُونَ الصَّالِحَاتِ أَنَّ لَهُمْ أَجْرًا حَسَنًا',
    reference: 'سورة الكهف [1-2]'
  },
  {
    id: 'q-36',
    surahNumber: 36,
    ayahNumber: 1,
    title: 'سورة يس',
    titleEn: 'Surah Ya-Sin',
    subtitle: 'قلب القرآن وتثبيت الإيمان والبعث',
    subtitleEn: 'Ya-Sin • 83 Verses',
    content: 'يس ۚ وَالْقُرْآنِ الْحَكِيمِ ۚ إِنَّكَ لَمِنَ الْمُرْسَلِينَ ۚ عَلَىٰ صِرَاطٍ مُسْتَقِيمٍ ۚ تَنْزِيلَ الْعَزِيزِ الرَّحِيمِ',
    reference: 'سورة يس [1-5]'
  },
  {
    id: 'q-67',
    surahNumber: 67,
    ayahNumber: 1,
    title: 'سورة الملك',
    titleEn: 'Surah Al-Mulk',
    subtitle: 'المانعة المنجية من عذاب القبر',
    subtitleEn: 'The Sovereignty • 30 Verses',
    content: 'تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ ۙ الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا ۚ وَهُوَ الْعَزِيزُ الْغَفُورُ',
    reference: 'سورة الملك [1-2]'
  },
  {
    id: 'q-112',
    surahNumber: 112,
    ayahNumber: 1,
    title: 'سورة الإخلاص',
    titleEn: 'Surah Al-Ikhlas',
    subtitle: 'تعدل ثلث القرآن في التوحيد',
    subtitleEn: 'Sincerity • 4 Verses',
    content: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۚ اللَّهُ الصَّمَدُ ۚ لَمْ يَلِدْ وَلَمْ يُولَدْ ۚ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
    reference: 'سورة الإخلاص [1-4]'
  },
  {
    id: 'q-94',
    surahNumber: 94,
    ayahNumber: 1,
    title: 'سورة الشرح',
    titleEn: 'Surah Ash-Sharh',
    subtitle: 'فإن مع العسر يسرا إن مع العسر يسرا',
    subtitleEn: 'The Relief • 8 Verses',
    content: 'أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ • وَوَضَعْنَا عَنْكَ وِزْرَكَ • الَّذِي أَنْقَضَ ظَهْرَكَ • وَرَفَعْنَا لَكَ ذِكْرَكَ • فَإِنَّ مَعَ الْعُسْرِ يُسْرًا • إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    reference: 'سورة الشرح [1-6]'
  },
  {
    id: 'q-55',
    surahNumber: 55,
    ayahNumber: 1,
    title: 'سورة الرحمن',
    titleEn: 'Surah Ar-Rahman',
    subtitle: 'عروس القرآن • فبأي آلاء ربكما تكذبان',
    subtitleEn: 'The Beneficent • 78 Verses',
    content: 'الرَّحْمَٰنُ • عَلَّمَ الْقُرْآنَ • خَلَقَ الْإِنْسَانَ • عَلَّمَهُ الْبَيَانَ • الشَّمْسُ وَالْقَمَرُ بِحُسْبَانٍ • وَالنَّجْمُ وَالشَّجَرُ يَسْجُدَانِ',
    reference: 'سورة الرحمن [1-6]'
  }
];

// Rich Prophetic Hadith Dataset
const HADITH_DATABASE = [
  {
    id: 'h-1',
    title: 'حديث إنما الأعمال بالنيات',
    titleEn: 'Hadith: Actions are by Intentions',
    subtitle: 'أصل الدين ومدار قبول الطاعات',
    subtitleEn: 'Sahih Al-Bukhari & Muslim',
    content: '« إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى، فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى دُنْيَا يُصِيبُهَا، أَوْ إِلَى امْرَأَةٍ يَنْكِحُهَا، فَهِجْرَتُهُ إِلَى مَا هَاجَرَ إِلَيْهِ »',
    reference: 'صحيح البخاري ومسلم - عن عمر بن الخطاب'
  },
  {
    id: 'h-2',
    title: 'حديث فضل تلاوة القرآن الكريم',
    titleEn: 'Virtue of Reciting Quran',
    subtitle: 'الحسنة بعشر أمثالها إلى سبعمائة ضعف',
    subtitleEn: 'Sunan At-Tirmidhi',
    content: '« مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ، وَالحَسَنَةُ بِعَشْرِ أَمْثَالِهَا، لاَ أَقُولُ الم حَرْفٌ، وَلَكِنْ أَلِفٌ حَرْفٌ وَلاَمٌ حَرْفٌ وَمِيمٌ حَرْفٌ »',
    reference: 'سنن الترمذي - حديث صحيح'
  },
  {
    id: 'h-3',
    title: 'حديث لا يؤمن أحدكم حتى يحب لأخيه',
    titleEn: 'Hadith: Brotherhood and Love',
    subtitle: 'كمال الإيمان ومحبة الخير للناس',
    subtitleEn: 'Sahih Al-Bukhari',
    content: '« لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ »',
    reference: 'صحيح البخاري - عن أنس بن مالك'
  },
  {
    id: 'h-4',
    title: 'حديث كلمتان خفيفتان على اللسان',
    titleEn: 'Two Beloved Words to Allah',
    subtitle: 'ثقيلتان في الميزان حبيبتان إلى الرحمن',
    subtitleEn: 'Sahih Al-Bukhari & Muslim',
    content: '« كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي المِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ العَظِيمِ »',
    reference: 'صحيح البخاري ومسلم - عن أبي هريرة'
  },
  {
    id: 'h-5',
    title: 'حديث فضل الصلاة على النبي ﷺ',
    titleEn: 'Sending Blessings upon the Prophet',
    subtitle: 'صلاة الله عشراً ومحو السيئات ورفع الدرجات',
    subtitleEn: 'Sahih Muslim',
    content: '« مَنْ صَلَّى عَلَيَّ صَلاَةً وَاحِدَةً، صَلَّى اللَّهُ عَلَيْهِ بِهَا عَشْرًا »',
    reference: 'صحيح مسلم - عن أبي هريرة'
  },
  {
    id: 'h-6',
    title: 'حديث من سلك طريقا يلتمس فيه علما',
    titleEn: 'Hadith: Seeking Knowledge',
    subtitle: 'طريق مسلوك إلى جنات النعيم',
    subtitleEn: 'Sahih Muslim',
    content: '« مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا، سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ »',
    reference: 'صحيح مسلم - عن أبي هريرة'
  }
];

// Rich Fortress of the Muslim (Adhkar & Duas)
const DUAS_DATABASE = [
  {
    id: 'd-1',
    title: 'سيد الاستغفار',
    titleEn: 'Sayyid Al-Istighfar',
    subtitle: 'أعظم أدعية التوبة والمغفرة',
    subtitleEn: 'The Master Supplication for Forgiveness',
    content: '« اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ »',
    reference: 'صحيح البخاري'
  },
  {
    id: 'd-2',
    title: 'دعاء تفريج الهم والكرب والحزن',
    titleEn: 'Dua for Relief of Distress & Anxiety',
    subtitle: 'دعاء ذي النون في بطن الحوت',
    subtitleEn: 'Supplication of Prophet Yunus',
    content: '« لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ »',
    reference: 'سورة الأنبياء [87] - سنن الترمذي'
  },
  {
    id: 'd-3',
    title: 'دعاء الصباح والمساء والتحصين',
    titleEn: 'Morning & Evening Protection',
    subtitle: 'حفظ من كل سوء وشر وهو السميع العليم',
    subtitleEn: 'Protection Supplication',
    content: '« بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ » (3 مرات)',
    reference: 'سنن أبي داود والترمذي'
  },
  {
    id: 'd-4',
    title: 'دعاء تيسير الأمور وقضاء الحوائج',
    titleEn: 'Dua for Ease and Guidance',
    subtitle: 'اللهم لا سهل إلا ما جعلته سهلا',
    subtitleEn: 'Supplication for Ease',
    content: '« اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا »',
    reference: 'صحيح ابن حبان'
  },
  {
    id: 'd-5',
    title: 'دعاء الاستخارة النبوية',
    titleEn: 'Dua Al-Istikhara',
    subtitle: 'طلب الخيرة من الله في كل الأمور',
    subtitleEn: 'Seeking Allah\'s Counsel',
    content: '« اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ »',
    reference: 'صحيح البخاري'
  }
];

// Pools of curated trending topics that cycle dynamically on pull-to-refresh
const TRENDING_POOLS = [
  [
    { label: 'آية الكرسي', labelEn: 'Ayat Al-Kursi', query: 'الكرسي' },
    { label: 'سورة الكهف', labelEn: 'Surah Al-Kahf', query: 'الكهف' },
    { label: 'دعاء الكرب والهم', labelEn: 'Relief of Distress', query: 'الكرب' },
    { label: 'إنما الأعمال بالنيات', labelEn: 'Hadith: Intentions', query: 'النيات' },
    { label: 'سيد الاستغفار', labelEn: 'Sayyid Al-Istighfar', query: 'الاستغفار' },
    { label: 'سورة الملك', labelEn: 'Surah Al-Mulk', query: 'الملك' }
  ],
  [
    { label: 'سورة يس', labelEn: 'Surah Ya-Sin', query: 'يس' },
    { label: 'سورة الرحمن', labelEn: 'Surah Ar-Rahman', query: 'الرحمن' },
    { label: 'الصلاة على النبي ﷺ', labelEn: 'Blessings on Prophet', query: 'الصلاة على النبي' },
    { label: 'دعاء الاستخارة', labelEn: 'Dua Al-Istikhara', query: 'الاستخارة' },
    { label: 'أذكار الصباح والمساء', labelEn: 'Morning & Evening Duas', query: 'الصباح' },
    { label: 'سورة الشرح', labelEn: 'Surah Ash-Sharh', query: 'الشرح' }
  ],
  [
    { label: 'سورة الفاتحة', labelEn: 'Surah Al-Fatihah', query: 'الفاتحة' },
    { label: 'سورة الإخلاص', labelEn: 'Surah Al-Ikhlas', query: 'الإخلاص' },
    { label: 'كلمتان خفيفتان', labelEn: 'Beloved Words to Allah', query: 'خفيفتان' },
    { label: 'تيسير الأمور والفرج', labelEn: 'Ease & Guidance', query: 'تيسير' },
    { label: 'طلب العلم والجنة', labelEn: 'Seeking Knowledge', query: 'علما' },
    { label: 'فضل تلاوة القرآن', labelEn: 'Virtue of Reciting', query: 'تلاوة' }
  ]
];

export const ExploreSearchTab: React.FC<ExploreSearchTabProps> = ({
  onBack,
  settings,
  setSettings,
  profile,
  setProfile,
  onNavigate,
  onOpenView,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SearchCategory>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);

  // Pull-to-refresh states for fluid lightness animation
  const [pullDistance, setPullDistance] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshSuccess, setRefreshSuccess] = useState(false);
  const [trendingPoolIdx, setTrendingPoolIdx] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);
  const isMouseDown = useRef(false);
  const PULL_THRESHOLD = 70; // Drag threshold to trigger refresh

  // Monitor scroll on the nearest scrolling ancestor
  useEffect(() => {
    const scrollParent = containerRef.current?.closest('.overflow-y-auto') || window;
    
    const handleScroll = () => {
      const st = scrollParent === window 
        ? window.scrollY 
        : (scrollParent as HTMLElement).scrollTop;
      setScrollTop(st);
      setIsScrolled(st > 20);
    };

    scrollParent.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      scrollParent.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const formatNumber = useNumberFormatter(settings);
  const isEnglish = settings.language === 'en';
  const isLuxe = false;
  const isRawdah = false;

  const defaultCity: City = {
    name: 'مكة المكرمة',
    country: 'السعودية',
    lat: 21.4225,
    lng: 39.8262
  };

  const selectedCity: City = useMemo(() => {
    try {
      const saved = localStorage.getItem('ajar_selected_city');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.lat && parsed.lng) return parsed;
      }
    } catch {}
    return (settings as any).selectedCity || defaultCity;
  }, [settings]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const handleCopyText = (id: string, text: string) => {
    triggerHaptic('selection');
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast(isEnglish ? 'Copied to clipboard' : 'تم النسخ بنجاح');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Execute smooth fluid pull-to-refresh
  const executeRefresh = () => {
    setIsRefreshing(true);
    setPullDistance(56);
    triggerHaptic('selection');

    // Simulate snappy fresh data sync & rotation of spiritual topics
    setTimeout(() => {
      setTrendingPoolIdx(prev => (prev + 1) % TRENDING_POOLS.length);
      setRefreshKey(prev => prev + 1);
      setRefreshSuccess(true);
      triggerHaptic('success');
      showToast(isEnglish ? '✨ Search results & widgets refreshed!' : '✨ تم تحديث النتائج والمحتوى الإيماني بنجاح!');

      setTimeout(() => {
        setRefreshSuccess(false);
        setIsRefreshing(false);
        setPullDistance(0);
      }, 650);
    }, 900);
  };

  // Touch gesture listeners for Pull-to-Refresh
  const handleTouchStart = (e: React.TouchEvent) => {
    if (scrollTop <= 5 && !isRefreshing) {
      touchStartY.current = e.touches[0].clientY;
      setIsPulling(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isPulling || isRefreshing || scrollTop > 5) return;
    const currentY = e.touches[0].clientY;
    const diffY = currentY - touchStartY.current;
    if (diffY > 0) {
      // Elastic resistance curve for authentic fluid lightness
      const pull = Math.min(105, Math.pow(diffY, 0.82) * 1.35);
      setPullDistance(pull);
      if (pull >= PULL_THRESHOLD && pullDistance < PULL_THRESHOLD) {
        triggerHaptic('impact');
      }
    } else {
      setPullDistance(0);
    }
  };

  const handleTouchEnd = () => {
    if (!isPulling) return;
    setIsPulling(false);
    if (pullDistance >= PULL_THRESHOLD && !isRefreshing) {
      executeRefresh();
    } else {
      setPullDistance(0);
    }
  };

  // Mouse drag handlers for desktop preview / testing
  const handleMouseDown = (e: React.MouseEvent) => {
    if (scrollTop <= 5 && !isRefreshing && e.clientY < 320) {
      touchStartY.current = e.clientY;
      isMouseDown.current = true;
      setIsPulling(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isMouseDown.current || isRefreshing) return;
    const diffY = e.clientY - touchStartY.current;
    if (diffY > 0) {
      const pull = Math.min(105, Math.pow(diffY, 0.82) * 1.35);
      setPullDistance(pull);
      if (pull >= PULL_THRESHOLD && pullDistance < PULL_THRESHOLD) {
        triggerHaptic('impact');
      }
    }
  };

  const handleMouseUp = () => {
    if (!isMouseDown.current) return;
    isMouseDown.current = false;
    setIsPulling(false);
    if (pullDistance >= PULL_THRESHOLD && !isRefreshing) {
      executeRefresh();
    } else {
      setPullDistance(0);
    }
  };

  // Active trending suggestion chips from dynamic pool
  const currentTrendingChips = TRENDING_POOLS[trendingPoolIdx] || TRENDING_POOLS[0];

  // Aggregated Search Filtering
  const filteredResults = useMemo(() => {
    const rawQuery = searchQuery.trim();
    const qLower = rawQuery.toLowerCase();
    const results: SearchResultItem[] = [];

    // 1. Quran Surahs (All 114 Surahs searchable with/without diacritics!)
    if (selectedCategory === 'all' || selectedCategory === 'quran') {
      SURAHS_114_LIST.forEach(surah => {
        if (!rawQuery || matchesSurahQuery(surah, rawQuery)) {
          results.push({
            id: `surah-${surah.number}`,
            type: 'quran',
            title: `سورة ${surah.name}`,
            titleEn: `Surah ${surah.englishName}`,
            subtitle: `${surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} • ${surah.numberOfAyahs} آية • صفحة ${surah.page}`,
            subtitleEn: `${surah.revelationType} • ${surah.numberOfAyahs} Verses • Page ${surah.page}`,
            content: `${surah.nameWithTashkeel} (${surah.englishNameTranslation}) - سورة ${surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}، عدد آياتها ${surah.numberOfAyahs} آية، تبدأ في الصفحة ${surah.page} من المصحف الشريف.`,
            reference: `المصحف الشريف • سورة ${surah.name} [${surah.number}]`,
            surahNumber: surah.number,
            onClick: () => {
              triggerHaptic('selection');
              onNavigate('quran', { surahNumber: surah.number });
            }
          });
        }
      });

      // Special key verses (like Ayat Al-Kursi)
      QURAN_DATABASE.forEach(item => {
        if (item.ayahNumber && (!rawQuery || normalizeArabicText(item.title).includes(normalizeArabicText(rawQuery)) || normalizeArabicText(item.content).includes(normalizeArabicText(rawQuery)))) {
          results.push({
            id: item.id,
            type: 'quran',
            title: item.title,
            titleEn: item.titleEn,
            subtitle: item.subtitle,
            subtitleEn: item.subtitleEn,
            content: item.content,
            reference: item.reference,
            surahNumber: item.surahNumber,
            ayahNumber: item.ayahNumber,
            onClick: () => {
              triggerHaptic('selection');
              onNavigate('quran', { surahNumber: item.surahNumber });
            }
          });
        }
      });
    }

    // 2. Prophetic Hadiths (Searchable with/without diacritics)
    if (selectedCategory === 'all' || selectedCategory === 'hadith') {
      HADITH_DATABASE.forEach(item => {
        if (
          !rawQuery || 
          normalizeArabicText(item.title).includes(normalizeArabicText(rawQuery)) || 
          normalizeArabicText(item.content).includes(normalizeArabicText(rawQuery)) ||
          item.titleEn.toLowerCase().includes(qLower) || 
          item.reference.toLowerCase().includes(qLower)
        ) {
          results.push({
            id: item.id,
            type: 'hadith',
            title: item.title,
            titleEn: item.titleEn,
            subtitle: item.subtitle,
            subtitleEn: item.subtitleEn,
            content: item.content,
            reference: item.reference,
            onClick: () => {
              triggerHaptic('selection');
              if (onOpenView) onOpenView('hadith');
            }
          });
        }
      });
    }

    // 3. Adhkar and Duas (Searchable with/without diacritics)
    if (selectedCategory === 'all' || selectedCategory === 'duas') {
      DUAS_DATABASE.forEach(item => {
        if (
          !rawQuery || 
          normalizeArabicText(item.title).includes(normalizeArabicText(rawQuery)) || 
          normalizeArabicText(item.content).includes(normalizeArabicText(rawQuery)) ||
          item.titleEn.toLowerCase().includes(qLower) || 
          item.subtitle.toLowerCase().includes(qLower)
        ) {
          results.push({
            id: item.id,
            type: 'dua',
            title: item.title,
            titleEn: item.titleEn,
            subtitle: item.subtitle,
            subtitleEn: item.subtitleEn,
            content: item.content,
            reference: item.reference,
            onClick: () => {
              triggerHaptic('selection');
              onNavigate('duas');
            }
          });
        }
      });
    }

    return results;
  }, [searchQuery, selectedCategory, onNavigate, onOpenView]);

  return (
    <div 
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="w-full min-h-screen pb-32 pt-1 px-3.5 sm:px-5 max-w-[560px] mx-auto select-none relative text-slate-900 dark:text-white"
      dir={isEnglish ? 'ltr' : 'rtl'}
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-5 inset-x-0 z-[200] flex justify-center pointer-events-none px-4"
          >
            <div className={`px-4 py-2 rounded-full shadow-xl text-xs font-bold backdrop-blur-xl border ${
              isRawdah 
                ? 'bg-[#03231c]/95 text-emerald-200 border-emerald-500/40 shadow-emerald-950/50' 
                : isLuxe 
                ? 'bg-[#181d26]/95 text-amber-200 border-amber-500/40 shadow-amber-950/50' 
                : 'bg-slate-900/95 dark:bg-white/95 text-white dark:text-slate-900 border-white/10 dark:border-slate-900/10'
            }`}>
              {toastMsg}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 0. Fluid Pull-to-Refresh Indicator (ميزة السحب للأسفل للتحديث بحركة انسيابية تعبر عن خفة الواجهة) */}
      <motion.div
        style={{
          height: isRefreshing ? 58 : pullDistance,
          opacity: pullDistance > 6 || isRefreshing ? 1 : 0
        }}
        transition={isPulling ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 28 }}
        className="overflow-hidden flex items-center justify-center relative w-full pointer-events-none select-none z-20"
      >
        <div 
          className={`flex items-center gap-2.5 px-4 py-2 rounded-full border shadow-xl backdrop-blur-2xl transition-all duration-200 ${
            refreshSuccess
              ? 'bg-emerald-500 text-white border-emerald-400 shadow-emerald-500/30 scale-105'
              : isRawdah
              ? 'bg-[#03231c]/95 text-emerald-200 border-emerald-500/40 shadow-[0_10px_30px_rgba(2,44,34,0.6)]'
              : isLuxe
              ? 'bg-[#181d26]/95 text-amber-200 border-amber-500/40 shadow-[0_10px_30px_rgba(0,0,0,0.6)]'
              : 'bg-white/95 dark:bg-[#1a1c24]/95 text-blue-600 dark:text-blue-400 border-blue-500/30 dark:border-blue-400/25 shadow-blue-500/20'
          }`}
        >
          {refreshSuccess ? (
            <>
              <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 450, damping: 22 }}>
                <CheckCircle2 className="w-4 h-4 text-white" />
              </motion.div>
              <span className="text-xs font-bold">{isEnglish ? 'Results Updated!' : 'تم تحديث النتائج بنجاح!'}</span>
            </>
          ) : isRefreshing ? (
            <>
              <motion.div 
                animate={{ rotate: 360 }} 
                transition={{ repeat: Infinity, duration: 0.85, ease: 'linear' }}
              >
                <RefreshCw className="w-4 h-4 text-blue-500 dark:text-blue-400" />
              </motion.div>
              <span className="text-xs font-bold tracking-tight">
                {isEnglish ? 'Refreshing search & spiritual widgets...' : 'جارٍ تحديث واجهة البحث والنتائج...'}
              </span>
            </>
          ) : (
            <>
              <motion.div 
                style={{ 
                  rotate: Math.min(180, (pullDistance / PULL_THRESHOLD) * 180),
                  scale: Math.min(1.25, 0.75 + (pullDistance / PULL_THRESHOLD) * 0.45)
                }}
                className="transition-transform duration-75"
              >
                {pullDistance >= PULL_THRESHOLD ? (
                  <Sparkles className="w-4 h-4 text-blue-500 dark:text-blue-400 animate-pulse" />
                ) : (
                  <ArrowDown className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                )}
              </motion.div>
              <span className="text-[11.5px] font-bold">
                {pullDistance >= PULL_THRESHOLD
                  ? (isEnglish ? 'Release to refresh' : 'أفلت لتحديث النتائج الآن ✨')
                  : (isEnglish ? 'Pull down to refresh' : 'اسحب للأسفل لتحديث النتائج')}
              </span>
            </>
          )}
        </div>
      </motion.div>

      {/* Scroll Detection Sentinel */}
      <div ref={sentinelRef} className="w-full h-px pointer-events-none -mt-2 mb-1" />

      {/* 1. Header & Title Banner */}
      <motion.div 
        animate={{ 
          opacity: isScrolled ? 0.65 : 1, 
          scale: isScrolled ? 0.98 : 1,
          marginBottom: isScrolled ? 4 : 12 
        }}
        transition={{ duration: 0.2 }}
        className="text-start"
      >
        <div className="flex items-center gap-2 mb-1">
          <div className={`w-8 h-8 rounded-[12px] flex items-center justify-center shadow-xs text-white ${
            isRawdah
              ? 'bg-gradient-to-tr from-emerald-700 to-teal-500'
              : isLuxe
              ? 'bg-gradient-to-tr from-amber-600 to-yellow-500'
              : 'bg-gradient-to-tr from-blue-600 to-sky-400'
          }`}>
            <Search className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black text-[#1f1f1f] dark:text-white tracking-tight">
              {isEnglish ? 'Search' : 'البحث'}
            </h1>
            <p className="text-[11.5px] text-[#747775] dark:text-[#8e918f]">
              {isEnglish ? 'Explore Holy Quran, Hadiths, Duas, and Spiritual Widgets' : 'بحث فوري في سور وآيات القرآن الكريم، الأحاديث النبوية، وحصن المسلم'}
            </p>
          </div>
        </div>
      </motion.div>

      {/* 2. Floating Sticky Search Header (شريط بحث يطفو بحركة انسيابية ويكون عائماً عند النزول) */}
      <div 
        className={`sticky top-1.5 z-40 transition-all duration-300 ${
          isScrolled 
            ? '-mx-1 sm:-mx-2 px-3 sm:px-4 pt-1.5 pb-2.5 rounded-2xl sm:rounded-3xl bg-white/90 dark:bg-[#111218]/90 backdrop-blur-2xl shadow-[0_16px_40px_-8px_rgba(0,0,0,0.18)] dark:shadow-[0_24px_50px_-8px_rgba(0,0,0,0.85)] border border-slate-200/80 dark:border-white/[0.1] ' + (
                isRawdah 
                  ? 'border-emerald-500/35 shadow-[0_16px_45px_-8px_rgba(2,44,34,0.6)]' 
                  : isLuxe 
                  ? 'border-amber-500/35 shadow-[0_16px_45px_-8px_rgba(0,0,0,0.7)]' 
                  : ''
              )
            : 'bg-transparent -mx-3.5 sm:-mx-5 px-3.5 sm:px-5 pt-0 pb-2 mb-2'
        }`}
      >
        {/* Floating Unified Search Bar */}
        <AppSearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={isEnglish ? 'Search Surahs, Ayahs, Hadiths, or Duas...' : 'ابحث عن سورة، آية، حديث نبوي، أو دعاء...'}
          isScrolled={isScrolled}
          themeStyle={settings.appStyle}
          size="md"
          trailing={
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Interactive Refresh Icon Button */}
              <button
                type="button"
                onClick={() => {
                  if (!isRefreshing) executeRefresh();
                }}
                disabled={isRefreshing}
                className="w-7 h-7 rounded-full bg-slate-100/80 dark:bg-white/[0.08] hover:bg-blue-50 dark:hover:bg-blue-950/40 text-[#747775] dark:text-[#8e918f] hover:text-blue-600 dark:hover:text-blue-400 flex items-center justify-center transition-all active:scale-85 cursor-pointer"
                title={isEnglish ? 'Pull down or tap to refresh' : 'اسحب للأسفل أو انقر للتحديث'}
              >
                <RefreshCw className={`w-3.5 h-3.5 transition-transform ${isRefreshing ? 'animate-spin text-blue-500' : ''}`} />
              </button>

              {/* Floating Pill indicator on scroll */}
              {isScrolled && (
                <div className={`hidden sm:flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  isRawdah
                    ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/25'
                    : isLuxe
                    ? 'text-amber-300 bg-amber-500/15 border-amber-500/25'
                    : 'text-blue-600 dark:text-blue-400 bg-blue-500/10 dark:bg-blue-400/10 border-blue-500/20'
                }`}>
                  <Sparkles className="w-3 h-3 animate-spin" style={{ animationDuration: '4s' }} />
                  <span>{isEnglish ? 'Floating' : 'عائم'}</span>
                </div>
              )}
            </div>
          }
        />

        {/* 3. Floating Filter Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2">
          {[
            { id: 'all' as SearchCategory, labelAr: 'الكل', labelEn: 'All', icon: <Layers className="w-3 h-3" /> },
            { id: 'quran' as SearchCategory, labelAr: 'القرآن الكريم', labelEn: 'Quran', icon: <BookOpen className="w-3 h-3" /> },
            { id: 'hadith' as SearchCategory, labelAr: 'الأحاديث النبوية', labelEn: 'Hadith', icon: <BookMarked className="w-3 h-3" /> },
            { id: 'duas' as SearchCategory, labelAr: 'الأدعية والأذكار', labelEn: 'Duas', icon: <Heart className="w-3 h-3" /> },
          ].map((tab) => {
            const isSelected = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  triggerHaptic('selection');
                  setSelectedCategory(tab.id);
                }}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer active:scale-95 ${
                  isSelected
                    ? isRawdah
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs scale-102 ring-1 ring-emerald-400/30'
                      : isLuxe
                      ? 'bg-gradient-to-r from-amber-600 to-yellow-600 text-white shadow-xs scale-102 ring-1 ring-amber-400/30'
                      : 'bg-blue-600 dark:bg-blue-500 text-white shadow-xs scale-102 ring-1 ring-blue-400/30'
                    : 'bg-white/90 dark:bg-[#1a1b22]/90 text-[#444746] dark:text-[#c4c7c5] hover:bg-white dark:hover:bg-white/10 border border-slate-200/60 dark:border-white/[0.08] shadow-2xs'
                }`}
              >
                {tab.icon}
                <span>{isEnglish ? tab.labelEn : tab.labelAr}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Elastic rubber-band motion container for search results and spiritual widgets */}
      <motion.div
        style={{
          transform: isPulling || pullDistance > 0 ? `translateY(${pullDistance * 0.38}px)` : undefined
        }}
        transition={{ type: "spring", stiffness: 350, damping: 28 }}
      >
        {/* 4. Trending Quick Search Chips with Dynamic Pool Rotation */}
        {!searchQuery && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2 px-0.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#747775] dark:text-[#8e918f]">
                <TrendingUp className="w-3.5 h-3.5 text-blue-500" />
                <span>{isEnglish ? 'Popular Searches' : 'عمليات البحث الشائعة'}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setTrendingPoolIdx(prev => (prev + 1) % TRENDING_POOLS.length);
                }}
                className="text-[10px] font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-2.5 h-2.5" />
                <span>{isEnglish ? 'More suggestions' : 'اقتراحات أخرى'}</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {currentTrendingChips.map((chip, idx) => (
                <button
                  key={`${refreshKey}-${idx}`}
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setSearchQuery(chip.query);
                  }}
                  className="px-2.5 py-1 rounded-full text-[11.5px] font-medium bg-white/70 dark:bg-white/[0.04] hover:bg-blue-50 dark:hover:bg-blue-950/40 text-[#1f1f1f] dark:text-[#e3e3e3] border border-slate-200/50 dark:border-white/[0.04] transition-all active:scale-95 cursor-pointer shadow-2xs hover:shadow-xs hover:-translate-y-0.5"
                >
                  {isEnglish && chip.labelEn ? chip.labelEn : chip.label}
                </button>
              ))}
            </div>
          </div>
        )}

      {/* 5. Live Search Results List */}
      {searchQuery && (
        <div className="space-y-2.5 mb-6">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-[#747775] dark:text-[#8e918f]">
              {isEnglish ? `Results (${filteredResults.length})` : `نتائج البحث (${formatNumber(filteredResults.length)})`}
            </span>
          </div>

          {filteredResults.length === 0 ? (
            <div className="p-8 rounded-[24px] bg-white/50 dark:bg-white/[0.02] border border-slate-200/40 dark:border-white/[0.04] text-center">
              <Search className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                {isEnglish ? 'No matching results found' : 'لم يتم العثور على نتائج مطابقة'}
              </p>
              <p className="text-xs text-[#747775] dark:text-[#8e918f] mt-1">
                {isEnglish ? 'Try searching for other keywords like "Kahf", "Kursi", or "Morning"' : 'جرّب البحث بكلمات أخرى مثل "الكهف"، "الكرسي"، "الصيام"، أو "الاستغفار"'}
              </p>
            </div>
          ) : (
            filteredResults.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={M3_SPRINGS.expressiveTouch}
                className="rounded-[22px] bg-white dark:bg-[#1f2026] border border-slate-200/60 dark:border-white/[0.06] p-4 shadow-2xs space-y-2 text-start"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold ${
                      item.type === 'quran'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : item.type === 'hadith'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    }`}>
                      {item.type === 'quran' ? (isEnglish ? 'Quran' : 'قرآن كريم') : item.type === 'hadith' ? (isEnglish ? 'Hadith' : 'حديث نبوي') : (isEnglish ? 'Dua' : 'دعاء وذكر')}
                    </span>
                    <h3 className="text-sm font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                      {isEnglish ? item.titleEn : item.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyText(item.id, `${item.content}\n[${item.reference || ''}]`)}
                    className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-[#747775] dark:text-[#8e918f] transition-colors"
                    title={isEnglish ? 'Copy text' : 'نسخ النص'}
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <p className="text-[13px] font-amiri leading-relaxed text-[#2c3e50] dark:text-[#d1d5db]">
                  {item.content}
                </p>

                <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-white/[0.04]">
                  <span className="text-[10.5px] font-medium text-[#747775] dark:text-[#8e918f]">
                    {item.reference}
                  </span>

                  <button
                    type="button"
                    onClick={item.onClick}
                    className="flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    <span>{isEnglish ? 'Open' : 'فتح والانتقال'}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* 6. Transferred Islamic Widgets Section (كم تبقى لرمضان + أقرب مسجد + النفحة الإيمانية) */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center gap-2 px-1 pt-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <h2 className="text-sm font-black text-[#1f1f1f] dark:text-white tracking-tight">
            {isEnglish ? 'Spiritual Widgets & Highlights' : 'الودجات والنفحات الإيمانية'}
          </h2>
        </div>

        {/* 1. Ramadan Countdown Card */}
        <RamadanM3Card
          formatNumber={formatNumber}
          isEnglish={isEnglish}
        />

        {/* 2. Nearest Mosque Finder Card */}
        <NearestMosqueM3Card
          selectedCity={selectedCity}
          settings={settings}
          isEnglish={isEnglish}
        />

        {/* 3. Daily Spiritual Inspiration Card */}
        <DailyInspirationM3Card
          onShowToast={showToast}
          settings={settings}
          isEnglish={isEnglish}
        />
      </div>
      </motion.div>
    </div>
  );
};

export default ExploreSearchTab;
