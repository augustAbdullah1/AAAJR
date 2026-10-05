import type { PrayerMethod } from '../../../types';

export type SettingsSection = 
  | 'hub'
  | 'appearance'
  | 'prayer'
  | 'localization'
  | 'notifications'
  | 'privacy'
  | 'performance'
  | 'about';

export type SettingsModalType = 
  | 'athan'
  | 'prayer_method'
  | 'asr_school'
  | 'font'
  | 'lighting'
  | 'theme_style'
  | 'accent_color'
  | 'number_system'
  | 'language'
  | null;

export const AVAILABLE_FONTS = [
  { id: 'Thmanyah', name: 'خط ثمانية (الافتراضي)', nameEn: 'Thmanyah (Default)', badge: 'موصى به', badgeEn: 'Recommended', desc: 'الخط التلقائي الأنيق والمتقن لتطبيق آجر', descEn: 'Refined, modern Arabic typeface' },
  { id: 'Tajawal', name: 'خط تجوال', nameEn: 'Tajawal', badge: 'عصري', badgeEn: 'Modern', desc: 'خط مريح جداً للعين عند القراءة الممتدة', descEn: 'Clean and highly legible for long reading' },
  { id: 'Cairo', name: 'خط القاهرة', nameEn: 'Cairo', badge: 'بارز', badgeEn: 'Bold', desc: 'خط عريض وبارز يمنح فخامة للشاشة', descEn: 'Bold geometric with strong presence' },
  { id: 'Alexandria', name: 'خط الإسكندرية', nameEn: 'Alexandria', badge: 'هندسي', badgeEn: 'Geometric', desc: 'خط هندسي ناعم ومثالي للمواصفات الحديثة', descEn: 'Contemporary smooth geometric proportions' },
  { id: 'Amiri', name: 'خط أميري', nameEn: 'Amiri', badge: 'أصيل', badgeEn: 'Classic', desc: 'خط نسخ كلاسيكي عريق للقرآن الكريم', descEn: 'Classical Naskh calligraphy for the Quran' },
  { id: 'Almarai', name: 'خط المراعي', nameEn: 'Almarai', badge: 'سلس', badgeEn: 'Smooth', desc: 'خط متوازن للعين وسلس بالقراءة', descEn: 'Balanced, organic Arabic grotesque' },
  { id: 'system-ui', name: 'خط النظام', nameEn: 'System Font', badge: 'الهاتف', badgeEn: 'System', desc: 'الخط الافتراضي المدمج بنظام تشغيل الهاتف', descEn: 'Default native device system font' }
];

export const PRAYER_CALC_METHODS: { id: PrayerMethod; label: string; labelEn: string; desc: string; descEn: string }[] = [
  { id: 4, label: 'أم القرى - مكة المكرمة', labelEn: 'Umm Al-Qura (Makkah)', desc: 'المملكة العربية السعودية والخليج العربي', descEn: 'Saudi Arabia & Gulf region' },
  { id: 5, label: 'الهيئة المصرية العامة للمساحة', labelEn: 'Egyptian General Authority', desc: 'مصر وشمال إفريقيا وبلاد الشام', descEn: 'Egypt, North Africa & Levant' },
  { id: 3, label: 'رابطة العالم الإسلامي', labelEn: 'Muslim World League (MWL)', desc: 'أوروبا والشرق الأقصى والأمريكيتين', descEn: 'Europe, Far East & Americas' },
  { id: 2, label: 'الإسنا (ISNA) - أمريكا الشمالية', labelEn: 'ISNA (North America)', desc: 'الولايات المتحدة الأمريكية وكندا', descEn: 'United States & Canada' },
  { id: 8, label: 'جامعة العلوم الإسلامية بكراتشي', labelEn: 'Univ. of Islamic Sciences Karachi', desc: 'باكستان والهند وبنغلاديش وأفغانستان', descEn: 'Pakistan, India, Bangladesh' },
  { id: 15, label: 'وزارة الأوقاف والشؤون الإسلامية بالكويت', labelEn: 'Kuwait Ministry of Awqaf', desc: 'دولة الكويت', descEn: 'State of Kuwait' }
];

export const ACCENT_PALETTE = [
  { id: '#3b82f6', nameAr: 'أزرق سماوي', nameEn: 'Sky Blue', colorClass: 'bg-blue-500' },
  { id: '#10b981', nameAr: 'أخضر زمردي', nameEn: 'Emerald Green', colorClass: 'bg-emerald-500' },
  { id: '#f59e0b', nameAr: 'عنبر ذهبي', nameEn: 'Golden Amber', colorClass: 'bg-amber-500' },
  { id: '#8b5cf6', nameAr: 'بنفسجي ملكي', nameEn: 'Royal Purple', colorClass: 'bg-purple-500' },
  { id: '#f43f5e', nameAr: 'ياقوتي وردي', nameEn: 'Ruby Rose', colorClass: 'bg-rose-500' },
  { id: '#06b6d4', nameAr: 'سيان فيروزي', nameEn: 'Cyan Turquoise', colorClass: 'bg-cyan-500' }
];

export interface AthanVoiceItem {
  id: string;
  label: string;
  labelEn: string;
  muadhin: string;
  muadhinEn: string;
  desc: string;
  descEn: string;
  audioUrl: string;
  icon: string;
  isSynthesized?: boolean;
}

export const ATHAN_VOICES: AthanVoiceItem[] = [
  {
    id: 'makkah',
    label: 'أذان المسجد الحرام (مكة المكرمة)',
    labelEn: 'Makkah Al-Mukarramah',
    muadhin: 'الشيخ علي ملا',
    muadhinEn: 'Sheikh Ali Mullah',
    desc: 'النداء الخاشع والمهيب من رحاب الحرم المكي الشريف',
    descEn: 'Heart-soothing Makkah call from the Grand Mosque',
    audioUrl: 'https://cdn.aladhan.com/audio/adhans/makkah.mp3',
    icon: '🕋',
    isSynthesized: false
  },
  {
    id: 'madinah',
    label: 'أذان المسجد النبوي الشريف',
    labelEn: 'Madinah Al-Munawwarah',
    muadhin: 'الشيخ عبدالمجيد السريحي',
    muadhinEn: 'Sheikh Abdul Majeed Al-Surayhi',
    desc: 'نداء طيب مبارك بنبرة حجازية أصيلة من منارة المسجد النبوي',
    descEn: 'Prophetic sanctuary Athan from Madinah',
    audioUrl: 'https://cdn.aladhan.com/audio/adhans/madina.mp3',
    icon: '🕌',
    isSynthesized: false
  },
  {
    id: 'quds',
    label: 'أذان المسجد الأقصى المبارك',
    labelEn: 'Al-Aqsa Mosque (Jerusalem)',
    muadhin: 'أذان بيت المقدس الشريف',
    muadhinEn: 'Bait Al-Maqdis Athan',
    desc: 'أذان أصيل مهيب يصدح من مآذن المسجد الأقصى المبارك',
    descEn: 'Blessed authentic call from Al-Aqsa Mosque',
    audioUrl: 'https://cdn.aladhan.com/audio/adhans/quds.mp3',
    icon: '✨',
    isSynthesized: false
  },
  {
    id: 'egypt',
    label: 'أذان مصر وجامع الأزهر الشريف',
    labelEn: 'Cairo & Al-Azhar Mosque',
    muadhin: 'الشيخ محمد رفعت',
    muadhinEn: 'Sheikh Muhammad Rifat',
    desc: 'الأذان المصري الكلاسيكي الخاشع بنغم البياتي الأصيل',
    descEn: 'Classic Egyptian spiritual call to prayer',
    audioUrl: 'https://cdn.aladhan.com/audio/adhans/egypt.mp3',
    icon: '🌙',
    isSynthesized: false
  },
  {
    id: 'soft_chime',
    label: 'نداء هادئ ونغمة لطيفة',
    labelEn: 'Gentle Spiritual Chime',
    muadhin: 'رنين بلوري خافت',
    muadhinEn: 'Harmonic Crystal Tone',
    desc: 'رنين ناعم وتكبيرات خافتة مريحة للعمل والاجتماعات',
    descEn: 'Subtle chime for quiet offices and study',
    audioUrl: '',
    icon: '🔔',
    isSynthesized: true
  }
];
