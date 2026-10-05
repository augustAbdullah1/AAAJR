export interface CardStudioTheme {
  id: string;
  nameAr: string;
  nameEn: string;
  grad: string;
  border: string;
  accent: string;
  glow: string;
  bgHex: string;
  textColor?: string;
  foilGrad?: string;
}

export interface CardStudioFont {
  id: string;
  nameAr: string;
  nameEn: string;
  fontFamily: string;
  category: 'traditional' | 'modern' | 'kufic' | 'naskh';
}

export interface CardStudioFrame {
  id: string;
  nameAr: string;
  nameEn: string;
  description: string;
  type: 'royal' | 'arch' | 'ornamental' | 'double_border' | 'modern' | 'dome' | 'minimal' | 'none';
}

export interface CardStudioOrnament {
  id: string;
  nameAr: string;
  nameEn: string;
  description: string;
  svgType: 'arabesque' | 'stars' | 'floral' | 'geometric' | 'zellij' | 'mashrabiya' | 'hexagram' | 'dots' | 'kufic' | 'girih' | 'none';
}

export interface CardStudioLayer {
  id: string;
  nameAr: string;
  nameEn: string;
  type: 'badge' | 'icon' | 'calligraphy' | 'title' | 'subtitle' | 'content' | 'translation' | 'source' | 'frame' | 'pattern' | 'vignette' | 'watermark';
  visible: boolean;
  locked: boolean;
  opacity: number;
  blendMode?: 'normal' | 'multiply' | 'screen' | 'overlay';
  order: number;
}

export interface IslamicScriptureItem {
  id: string;
  category: 'quran' | 'hadith' | 'dua' | 'friday' | 'wisdom' | 'patience' | 'morning';
  categoryTitle: string;
  title: string;
  subtitle: string;
  content: string;
  translation?: string;
  source: string;
  badge: string;
  iconName: string;
}

export interface CardStudioState {
  // Text Content
  title: string;
  subtitle: string;
  content: string;
  translation: string;
  source: string;
  badge: string;
  calligraphyHeader: string; // e.g. بسم الله الرحمن الرحيم
  
  // Theme & Canvas
  themeId: string;
  ratio: 'standard' | 'story' | 'square' | 'wide';
  frameStyle: string;
  fontFamily: string;
  iconName: string;
  
  // Pattern & Ornaments
  ornamentPattern: string;
  patternColor: string;
  patternOpacity: number;
  patternScale: number;
  
  // Advanced Typography
  numeralStyle: 'eastern' | 'western';
  fontSize: 'normal' | 'large' | 'xlarge' | 'massive';
  textAlign: 'center' | 'right' | 'justify';
  textShadow: 'none' | 'subtle' | 'glow' | 'gold_foil' | 'emerald_foil' | 'silver_foil' | 'emboss';
  lineHeight: 'tight' | 'normal' | 'relaxed' | 'loose';
  letterSpacing: number; // 0 to 4
  kashidaIntensity: number; // 0 to 3
  
  // Visual & Atmosphere Adjustments
  vignetteIntensity: number; // 0 to 100
  warmthFilter: number; // 0 to 100
  ambientGlowColor: string;
  showAmbientGlow: boolean;
  showCornerOrnaments: boolean;
  cornerOrnamentStyle: 'clover' | 'star' | 'arch' | 'classic';
  showWatermark: boolean;
  
  // Multi-layer Engine
  layers: CardStudioLayer[];
}

export interface CardStudioTemplate {
  id: string;
  category: 'quran' | 'hadith' | 'dua' | 'friday' | 'wisdom' | 'patience' | 'morning' | 'dhikr';
  categoryTitle: string;
  title: string;
  subtitle: string;
  content: string;
  translation?: string;
  source: string;
  badge: string;
  calligraphyHeader?: string;
  themeId: string;
  ratio: 'standard' | 'story' | 'square' | 'wide';
  frameStyle: string;
  fontFamily: string;
  iconName: string;
  ornamentPattern: string;
  patternColor?: string;
  patternOpacity?: number;
  textShadow?: 'none' | 'subtle' | 'glow' | 'gold_foil' | 'emerald_foil' | 'silver_foil' | 'emboss';
}

export const ISLAMIC_CALLIGRAPHY_PRESETS = [
  { id: 'bismillah', label: 'البسملة الشريفة', text: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ' },
  { id: 'salawat', label: 'الصلاة على النبي', text: 'ﷺ' },
  { id: 'jalla_jalaluh', label: 'جل جلاله', text: 'جَلَّ جَلَالُهُ' },
  { id: 'subhanallah', label: 'سبحان الله', text: 'سُبْحَانَ ٱللَّهِ وَبِحَمْدِهِ' },
  { id: 'alhamdulillah', label: 'الحمد لله', text: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَالَمِينَ' },
  { id: 'la_ilaha', label: 'التهليل', text: 'لَا إِلَٰهَ إِلَّا ٱللَّهُ' },
  { id: 'allah_akbar', label: 'التكبير', text: 'ٱللَّهُ أَكْبَرُ كَبِيرًا' },
  { id: 'astaghfirullah', label: 'الاستغفار', text: 'أَسْتَغْفِرُ ٱللَّهَ ٱلْعَظِيمَ وَأَتُوبُ إِلَيْهِ' },
];

export const CARD_STUDIO_THEMES: CardStudioTheme[] = [
  {
    id: 'emerald',
    nameAr: 'زمردي روحي',
    nameEn: 'Deep Emerald',
    grad: 'from-[#031d14] via-[#073827] to-[#02140d]',
    border: 'border-[#2ea043]/40',
    accent: '#7ee787',
    glow: '#2ea043',
    bgHex: '#031d14',
    foilGrad: 'linear-gradient(135deg, #7ee787 0%, #2ea043 50%, #d2f8d6 100%)',
  },
  {
    id: 'gold',
    nameAr: 'ذهب أندلسي',
    nameEn: 'Golden Amber',
    grad: 'from-[#1f1503] via-[#3d2b07] to-[#120c02]',
    border: 'border-[#d29922]/50',
    accent: '#ffd566',
    glow: '#d29922',
    bgHex: '#1f1503',
    foilGrad: 'linear-gradient(135deg, #ffe082 0%, #d4af37 45%, #fff9c4 70%, #aa7c11 100%)',
  },
  {
    id: 'azure',
    nameAr: 'سماوي ملكي',
    nameEn: 'Sky Azure',
    grad: 'from-[#061426] via-[#0c2545] to-[#040e1c]',
    border: 'border-[#388bfd]/40',
    accent: '#a8c7fa',
    glow: '#388bfd',
    bgHex: '#061426',
    foilGrad: 'linear-gradient(135deg, #a8c7fa 0%, #388bfd 50%, #e8f0fe 100%)',
  },
  {
    id: 'midnight',
    nameAr: 'سواد OLED نقي',
    nameEn: 'OLED Pure Black',
    grad: 'from-[#000000] via-[#050505] to-[#000000]',
    border: 'border-white/25',
    accent: '#f0f6fc',
    glow: '#ffffff',
    bgHex: '#000000',
    foilGrad: 'linear-gradient(135deg, #ffffff 0%, #a1a1aa 50%, #ffffff 100%)',
  },
  {
    id: 'indigo',
    nameAr: 'كحلي سلطاني',
    nameEn: 'Royal Indigo',
    grad: 'from-[#0d0d29] via-[#171647] to-[#08081c]',
    border: 'border-[#7c3aed]/40',
    accent: '#c084fc',
    glow: '#7c3aed',
    bgHex: '#0d0d29',
  },
  {
    id: 'ruby',
    nameAr: 'ياقوت دمشقي',
    nameEn: 'Damascus Ruby',
    grad: 'from-[#26060c] via-[#420e17] to-[#170306]',
    border: 'border-[#f43f5e]/45',
    accent: '#fda4af',
    glow: '#f43f5e',
    bgHex: '#26060c',
  },
  {
    id: 'forest',
    nameAr: 'أخضر زيتي',
    nameEn: 'Olive Forest',
    grad: 'from-[#121c10] via-[#1d2d1a] to-[#090f08]',
    border: 'border-[#65a30d]/40',
    accent: '#bef264',
    glow: '#65a30d',
    bgHex: '#121c10',
  },
  {
    id: 'turquoise',
    nameAr: 'تركواز مسجدي',
    nameEn: 'Mosque Turquoise',
    grad: 'from-[#031b21] via-[#062b34] to-[#011116]',
    border: 'border-[#06b6d4]/45',
    accent: '#67e8f9',
    glow: '#06b6d4',
    bgHex: '#031b21',
  },
  {
    id: 'amethyst',
    nameAr: 'بنفسجي ياقوتي',
    nameEn: 'Amethyst Violet',
    grad: 'from-[#180a26] via-[#29123e] to-[#0d0517]',
    border: 'border-[#a855f7]/40',
    accent: '#d8b4fe',
    glow: '#a855f7',
    bgHex: '#180a26',
  },
  {
    id: 'sunset',
    nameAr: 'شفق الغروب',
    nameEn: 'Warm Sunset',
    grad: 'from-[#240e04] via-[#3a1708] to-[#140601]',
    border: 'border-[#ea580c]/40',
    accent: '#fdba74',
    glow: '#ea580c',
    bgHex: '#240e04',
  },
  {
    id: 'desert',
    nameAr: 'رمال الحجاز',
    nameEn: 'Desert Dune',
    grad: 'from-[#1f1810] via-[#302619] to-[#120e09]',
    border: 'border-[#b45309]/35',
    accent: '#fcd34d',
    glow: '#b45309',
    bgHex: '#1f1810',
  },
  {
    id: 'monochrome',
    nameAr: 'بلاتيني أنيق',
    nameEn: 'Platinum Slate',
    grad: 'from-[#14151a] via-[#20232b] to-[#0d0e12]',
    border: 'border-slate-500/35',
    accent: '#cbd5e1',
    glow: '#94a3b8',
    bgHex: '#14151a',
  },
];

export const CARD_STUDIO_FONTS: CardStudioFont[] = [
  {
    id: 'amiri',
    nameAr: 'الأميري القرآني',
    nameEn: 'Amiri Quranic',
    fontFamily: '"Amiri", serif',
    category: 'traditional',
  },
  {
    id: 'scheherazade',
    nameAr: 'شهرزاد العثماني',
    nameEn: 'Scheherazade Uthmanic',
    fontFamily: '"Scheherazade New", serif',
    category: 'naskh',
  },
  {
    id: 'thmanyah',
    nameAr: 'ثمانية المعاصر',
    nameEn: 'Thmanyah Modern',
    fontFamily: '"Thmanyah", "Tajawal", sans-serif',
    category: 'modern',
  },
  {
    id: 'kufi',
    nameAr: 'ريم كوفي الهندسي',
    nameEn: 'Reem Kufi',
    fontFamily: '"Reem Kufi", sans-serif',
    category: 'kufic',
  },
  {
    id: 'tajawal',
    nameAr: 'تجوال المتزن',
    nameEn: 'Tajawal Clean',
    fontFamily: '"Tajawal", sans-serif',
    category: 'modern',
  },
  {
    id: 'cairo',
    nameAr: 'القاهرة العريض',
    nameEn: 'Cairo Bold',
    fontFamily: '"Cairo", sans-serif',
    category: 'modern',
  },
  {
    id: 'ruqaa',
    nameAr: 'عارف رقعة الأصيل',
    nameEn: 'Aref Ruqaa',
    fontFamily: '"Aref Ruqaa", serif',
    category: 'traditional',
  },
  {
    id: 'el_messiri',
    nameAr: 'المسيري الأندلسي',
    nameEn: 'El Messiri',
    fontFamily: '"El Messiri", sans-serif',
    category: 'traditional',
  },
  {
    id: 'alexandria',
    nameAr: 'الإسكندرية الهندسي',
    nameEn: 'Alexandria Modern',
    fontFamily: '"Alexandria", sans-serif',
    category: 'modern',
  },
];

export const CARD_STUDIO_FRAMES: CardStudioFrame[] = [
  {
    id: 'royal',
    nameAr: 'ملكي مذهب',
    nameEn: 'Royal Gold',
    type: 'royal',
    description: 'إطار مذهب فخم مع حواف مزدوجة وتوهج زاوي فاخر',
  },
  {
    id: 'arch',
    nameAr: 'محراب المسجد',
    nameEn: 'Mihrab Arch',
    type: 'arch',
    description: 'قوس إسلامي علوي يحاكي المحاريب العثمانية والأندلسية',
  },
  {
    id: 'dome',
    nameAr: 'قبة إسلامية',
    nameEn: 'Islamic Dome',
    type: 'dome',
    description: 'قوس مدبب يعلو البطاقة مستوحى من قباب المساجد الجامعة',
  },
  {
    id: 'ornamental',
    nameAr: 'أندلسي مزخرف',
    nameEn: 'Andalusian Filigree',
    type: 'ornamental',
    description: 'إطار بزوايا ونقوش منمنمة محفورة بدقة متناهية',
  },
  {
    id: 'double_border',
    nameAr: 'إطار المصحف المزدوج',
    nameEn: 'Double Quran Inset',
    type: 'double_border',
    description: 'خطان متوازيان يحاكيان إطارات صفحات المصحف الشريف',
  },
  {
    id: 'modern',
    nameAr: 'عصري فخم',
    nameEn: 'Modern Expressive',
    type: 'modern',
    description: 'حواف ناعمة ومنسجمة مع التصميم العصري الأنيق',
  },
  {
    id: 'minimal',
    nameAr: 'بسيط ناعم',
    nameEn: 'Minimalist Line',
    type: 'minimal',
    description: 'خط محيطي دقيق يبرز جمالية وسكينة النص',
  },
  {
    id: 'none',
    nameAr: 'بدون إطار',
    nameEn: 'Frameless Bleed',
    type: 'none',
    description: 'تصميم ممتد بحرية إلى الحواف',
  },
];

export const CARD_STUDIO_ORNAMENTS: CardStudioOrnament[] = [
  { id: 'arabesque', nameAr: 'أرابيسك أندلسي', nameEn: 'Arabesque Lattice', svgType: 'arabesque', description: 'شبكة هندسية إسلامية متشابكة مستوحاة من قصر الحمراء' },
  { id: 'stars', nameAr: 'نجمة ثمانية إسلامية', nameEn: '8-Point Star Grid', svgType: 'stars', description: 'الختم الثماني الإسلامي بنمط متماثل ومهيب' },
  { id: 'girih', nameAr: 'عقد جيريه الهندسي', nameEn: 'Girih Geometry', svgType: 'girih', description: 'نقوش جيريه تاريخية بالغة الدقة والتناغم' },
  { id: 'zellij', nameAr: 'زليج مغربي أصيل', nameEn: 'Moroccan Zellij', svgType: 'zellij', description: 'فسيفساء هندسية متداخلة بديعة بدقة فائقة' },
  { id: 'floral', nameAr: 'نقوش نباتية دمشقية', nameEn: 'Floral Damascene', svgType: 'floral', description: 'أغصان وأوراق نباتية منمنمة تحاكي الفن الدمشقي' },
  { id: 'mashrabiya', nameAr: 'مشربية حجازية', nameEn: 'Hijaz Mashrabiya', svgType: 'mashrabiya', description: 'تخريمات خشبية هندسية تراثية تضفي عمقاً وسكينة' },
  { id: 'hexagram', nameAr: 'سداسي متقاطع', nameEn: 'Sacred Hexagon', svgType: 'hexagram', description: 'أشكال هندسية سداسية متشابكة بتوازن دقيق' },
  { id: 'kufic', nameAr: 'خطوط كوفية هندسية', nameEn: 'Kufic Geometric Lines', svgType: 'kufic', description: 'خطوط متعامدة بزوايا هندسية تذكارية' },
  { id: 'subtle_dots', nameAr: 'سديم ونقاط روحانية', nameEn: 'Celestial Starfield', svgType: 'dots', description: 'نقاط ضوئية متناهية الصغر تشبه سماء الليل الصافية' },
  { id: 'none', nameAr: 'هادئ بدون نقش', nameEn: 'Clean Flat', svgType: 'none', description: 'خلفية متدرجة ناعمة ونقية بالكامل' },
];

export const PATTERN_COLOR_PRESETS = [
  { id: 'gold', nameAr: 'ذهبي مذهب', color: '#ffd566' },
  { id: 'emerald', nameAr: 'زمردي', color: '#7ee787' },
  { id: 'cyan', nameAr: 'سماوي', color: '#a8c7fa' },
  { id: 'white', nameAr: 'أبيض نقي', color: '#ffffff' },
  { id: 'silver', nameAr: 'فضي بلاتيني', color: '#cbd5e1' },
  { id: 'rose', nameAr: 'وردي', color: '#fda4af' },
  { id: 'amber', nameAr: 'كهرمان مشع', color: '#f59e0b' },
  { id: 'purple', nameAr: 'ياقوت بنفسجي', color: '#d8b4fe' },
];

export const DEFAULT_LAYERS: CardStudioLayer[] = [
  { id: 'badge', nameAr: 'الشارة العلوية', nameEn: 'Top Badge', type: 'badge', visible: true, locked: false, opacity: 100, blendMode: 'normal', order: 1 },
  { id: 'calligraphy', nameAr: 'البسملة / الاستفتاح', nameEn: 'Calligraphy Header', type: 'calligraphy', visible: true, locked: false, opacity: 100, blendMode: 'normal', order: 2 },
  { id: 'icon', nameAr: 'الأيقونة الروحية', nameEn: 'Center Icon', type: 'icon', visible: true, locked: false, opacity: 100, blendMode: 'normal', order: 3 },
  { id: 'title', nameAr: 'العنوان الرئيسي', nameEn: 'Main Title', type: 'title', visible: true, locked: false, opacity: 100, blendMode: 'normal', order: 4 },
  { id: 'subtitle', nameAr: 'العنوان الفرعي', nameEn: 'Subtitle', type: 'subtitle', visible: true, locked: false, opacity: 100, blendMode: 'normal', order: 5 },
  { id: 'content', nameAr: 'المتن / الآية / الحديث', nameEn: 'Scripture Body', type: 'content', visible: true, locked: false, opacity: 100, blendMode: 'normal', order: 6 },
  { id: 'translation', nameAr: 'الفائدة / الشرح', nameEn: 'Benefit / Meaning', type: 'translation', visible: true, locked: false, opacity: 100, blendMode: 'normal', order: 7 },
  { id: 'source', nameAr: 'المصدر والتخريج', nameEn: 'Source & Reference', type: 'source', visible: true, locked: false, opacity: 100, blendMode: 'normal', order: 8 },
  { id: 'frame', nameAr: 'الإطار والبرواز', nameEn: 'Frame Border', type: 'frame', visible: true, locked: false, opacity: 100, blendMode: 'normal', order: 9 },
  { id: 'pattern', nameAr: 'الزخرفة الخلفية', nameEn: 'Background Pattern', type: 'pattern', visible: true, locked: false, opacity: 25, blendMode: 'overlay', order: 10 },
  { id: 'vignette', nameAr: 'تعتيم الحواف (Vignette)', nameEn: 'Atmospheric Vignette', type: 'vignette', visible: true, locked: false, opacity: 60, blendMode: 'multiply', order: 11 },
  { id: 'watermark', nameAr: 'العلامة المائية', nameEn: 'Watermark Footer', type: 'watermark', visible: true, locked: false, opacity: 80, blendMode: 'normal', order: 12 },
];

export const SCRIPTURE_SEARCH_LIBRARY: IslamicScriptureItem[] = [
  {
    id: 'sc-1',
    category: 'quran',
    categoryTitle: 'قرآن وتدبر',
    title: 'طمأنينة القلوب بذكره',
    subtitle: 'نفحة قرآنية شريفة • تدبر وسكينة',
    content: 'الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    translation: 'شفاء الصدور وسكينة الأرواح في دوام استحضار عظمة الله وذكره في كل وقت وحين.',
    source: 'سورة الرعد • آية ٢٨',
    badge: 'آية كريمة',
    iconName: 'book',
  },
  {
    id: 'sc-2',
    category: 'patience',
    categoryTitle: 'الصبر والفرج',
    title: 'وعد الله الحق باليسر',
    subtitle: 'بشارة الأمل وانفراج الكروب',
    content: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا • إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    translation: 'لن يغلب عسر يسرين، والبشارة بالفرج ملازمة لكل ضيق وابتلاء من فضل الله.',
    source: 'سورة الشرح • آية ٥-٦',
    badge: 'بشارة ربانية',
    iconName: 'sun',
  },
  {
    id: 'sc-3',
    category: 'quran',
    categoryTitle: 'قرب الله ولطفه',
    title: 'إجابة دعاء المضطرين',
    subtitle: 'أعظم بشارة بالقرب الإلهي',
    content: 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ',
    translation: 'أقرب ما يكون العبد من ربه حين يسجد ويتضرع بدعاء خالص خاشع.',
    source: 'سورة البقرة • آية ١٨٦',
    badge: 'مناجاة',
    iconName: 'pray',
  },
  {
    id: 'sc-4',
    category: 'hadith',
    categoryTitle: 'سنة نبوية',
    title: 'أحب الأعمال إلى الله',
    subtitle: 'درر من هدي النبوة الشريفة',
    content: 'أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ',
    translation: 'المداومة على الطاعة ولو كانت يسيرة تصنع أثراً مباركاً في تزكية القلب والإيمان.',
    source: 'صحيح البخاري ومسلم',
    badge: 'حديث شريف',
    iconName: 'heart',
  },
  {
    id: 'sc-5',
    category: 'dua',
    categoryTitle: 'دعاء وتفريج',
    title: 'دعوة ذي النون المستجابة',
    subtitle: 'مفتاح كشف الكرب والضيق',
    content: 'لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
    translation: 'ما دعا بها مسلم في كربة إلا فرج الله عنه وأبدل خوفه أمناً وسكينة.',
    source: 'سورة الأنبياء • آية ٨٧',
    badge: 'دعاء مستجاب',
    iconName: 'pray',
  },
  {
    id: 'sc-6',
    category: 'friday',
    categoryTitle: 'يوم الجمعة',
    title: 'الصلاة والسلام على الحبيب',
    subtitle: 'نور وشفاعة وسكينة في ليلة الجمعة ويومها',
    content: 'إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ ۚ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا',
    translation: 'أكثروا من الصلاة على النبي المصطفى ﷺ تفرج همومكم وتغفر ذنوبكم.',
    source: 'سورة الأحزاب • آية ٥٦',
    badge: 'جمعة مباركة',
    iconName: 'sparkles',
  },
  {
    id: 'sc-7',
    category: 'wisdom',
    categoryTitle: 'درر الحكمة',
    title: 'بركة الصدقة والعفو',
    subtitle: 'سنابل الخير ونماء الأرزاق',
    content: 'مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ، وَمَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلَّا عِزًّا',
    translation: 'الإنفاق في وجوه البر يعود بالبركة والطمأنينة والنماء في الدنيا والآخرة.',
    source: 'صحيح مسلم • رقم ٢٥٨٨',
    badge: 'كنوز النبوة',
    iconName: 'deed',
  },
  {
    id: 'sc-8',
    category: 'morning',
    categoryTitle: 'أذكار الصباح والمساء',
    title: 'سيد الاستغفار',
    subtitle: 'تاج الأذكار وأعظم كلمات التوحيد',
    content: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ',
    translation: 'من قالها موقناً بها حين يمسي فمات دخل الجنة، وكذلك حين يصبح.',
    source: 'صحيح البخاري • رقم ٦٣٠٦',
    badge: 'سيد الاستغفار',
    iconName: 'sun',
  },
  {
    id: 'sc-9',
    category: 'patience',
    categoryTitle: 'الصبر والتوكل',
    title: 'معية الله الخاصة للمتقين',
    subtitle: 'سكينة التوكل على الحي الذي لا يموت',
    content: 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    translation: 'من ظفر بمعية الله الخاصة، نال التوفيق والسكينة وحفظ الرحمن في كل خطوة.',
    source: 'سورة البقرة • آية ١٥٣',
    badge: 'نور الإيمان',
    iconName: 'shield',
  },
  {
    id: 'sc-10',
    category: 'wisdom',
    categoryTitle: 'تسبيح وذكر',
    title: 'غراس الجنة العظيم',
    subtitle: 'كلمتان خفيفتان على اللسان ثقيلتان في الميزان',
    content: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ • سُبْحَانَ اللَّهِ الْعَظِيمِ',
    translation: 'أحب الكلام إلى الله تعالى، تملأ الميزان وترضي الرحمن.',
    source: 'متفق عليه',
    badge: 'كنوز التسبيح',
    iconName: 'tasbih',
  },
];

export const CARD_STUDIO_TEMPLATES: CardStudioTemplate[] = [
  {
    id: 'tpl-1',
    category: 'quran',
    categoryTitle: 'آية وتدبر',
    title: 'طمأنينة الصدور',
    subtitle: 'نفحة قرآنية شريفة • تدبر وسكينة',
    calligraphyHeader: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    content: 'الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    translation: 'شفاء الصدور وسكينة الأرواح في دوام استحضار عظمة الله وذكره في كل وقت وحين.',
    source: 'سورة الرعد • آية ٢٨',
    badge: 'آية كريمة',
    themeId: 'emerald',
    ratio: 'standard',
    frameStyle: 'royal',
    fontFamily: 'amiri',
    iconName: 'sparkles',
    ornamentPattern: 'arabesque',
    patternColor: '#7ee787',
    patternOpacity: 28,
    textShadow: 'gold_foil',
  },
  {
    id: 'tpl-2',
    category: 'patience',
    categoryTitle: 'بشائر الفرج',
    title: 'وعد الله باليسر',
    subtitle: 'تباشير الأمل وحسن الظن',
    calligraphyHeader: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    content: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا • إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    translation: 'لن يغلب عسر يسرين، والضيق يعقبه اتساع من فضل الله ورحمته.',
    source: 'سورة الشرح • آية ٥-٦',
    badge: 'بشارة ربانية',
    themeId: 'gold',
    ratio: 'standard',
    frameStyle: 'arch',
    fontFamily: 'amiri',
    iconName: 'sun',
    ornamentPattern: 'stars',
    patternColor: '#ffd566',
    patternOpacity: 32,
    textShadow: 'gold_foil',
  },
  {
    id: 'tpl-3',
    category: 'friday',
    categoryTitle: 'يوم الجمعة',
    title: 'نور بين الجمعتين',
    subtitle: 'الصلاة والسلام على الحبيب المصطفى ﷺ',
    calligraphyHeader: 'ﷺ',
    content: 'إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ ۚ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا',
    translation: 'أكثروا من الصلاة على النبي في ليلة الجمعة ويومها الأغر تنالوا شفاعته وبركته.',
    source: 'سورة الأحزاب • آية ٥٦',
    badge: 'جمعة مباركة',
    themeId: 'azure',
    ratio: 'story',
    frameStyle: 'dome',
    fontFamily: 'thmanyah',
    iconName: 'sparkles',
    ornamentPattern: 'floral',
    patternColor: '#a8c7fa',
    patternOpacity: 25,
    textShadow: 'glow',
  },
  {
    id: 'tpl-4',
    category: 'hadith',
    categoryTitle: 'حديث نبوي',
    title: 'أحب الأعمال إلى الله',
    subtitle: 'درر من هدي النبوة المباركة',
    calligraphyHeader: 'قَالَ رَسُولُ اللَّهِ ﷺ',
    content: 'أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ',
    translation: 'الاستمرار والمداومة على الطاعة ولو كانت يسيرة تصنع أثراً مباركاً في الإيمان.',
    source: 'صحيح البخاري ومسلم',
    badge: 'حديث شريف',
    themeId: 'indigo',
    ratio: 'square',
    frameStyle: 'ornamental',
    fontFamily: 'scheherazade',
    iconName: 'heart',
    ornamentPattern: 'zellij',
    patternColor: '#c084fc',
    patternOpacity: 28,
    textShadow: 'subtle',
  },
  {
    id: 'tpl-5',
    category: 'dua',
    categoryTitle: 'دعاء ومناجاة',
    title: 'تفريج الهموم والكروب',
    subtitle: 'دعاء ذي النون في ظلمات الحوت',
    calligraphyHeader: 'دُعَاءُ يُونُسَ عَلَيْهِ السَّلَامُ',
    content: 'لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
    translation: 'ما دعا بها مسلم في كربة إلا فرج الله عنه وأبدل خوفه أمناً وسكينة.',
    source: 'سورة الأنبياء • آية ٨٧',
    badge: 'دعاء مستجاب',
    themeId: 'midnight',
    ratio: 'standard',
    frameStyle: 'double_border',
    fontFamily: 'amiri',
    iconName: 'pray',
    ornamentPattern: 'subtle_dots',
    patternColor: '#ffffff',
    patternOpacity: 35,
    textShadow: 'glow',
  },
  {
    id: 'tpl-6',
    category: 'wisdom',
    categoryTitle: 'درر الحكمة',
    title: 'بركة الصدقة والمعروف',
    subtitle: 'سنابل الخير والإحسان إلى الخلق',
    calligraphyHeader: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    content: 'مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ، وَمَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلَّا عِزًّا',
    translation: 'الإنفاق في وجوه البر يعود بالبركة والطمأنينة والنماء في الدنيا والآخرة.',
    source: 'صحيح مسلم • رقم ٢٥٨٨',
    badge: 'كنوز النبوة',
    themeId: 'forest',
    ratio: 'standard',
    frameStyle: 'modern',
    fontFamily: 'tajawal',
    iconName: 'deed',
    ornamentPattern: 'mashrabiya',
    patternColor: '#bef264',
    patternOpacity: 22,
    textShadow: 'subtle',
  },
];
