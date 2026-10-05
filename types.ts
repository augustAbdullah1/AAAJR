
export type Tab = 'home' | 'search' | 'sections' | 'quran' | 'duas' | 'tasbih' | 'settings' | 'audio' | 'about' | 'widgets' | 'profile';

export type Theme = 'light_matte' | 'dark_matte';

export type AppStyle = 'main';

export type ViewState = 'menu' | 'duas' | 'prayer_full' | 'qibla' | 'profile' | 'settings' | 'asmaul_husna' | 'hadith' | 'tafsir' | 'tafsir_books' | 'cards';

export interface Dhikr {
  id: number;
  name: string;
  arabic: string;
  benefit?: string;
  goal?: number;
  count?: number;
}

export interface Dua {
  ID: number;
  ARABIC_TEXT: string;
  TRANSLATED_TEXT: string;
  repeat?: number; // Added repeat
  BOTTOM_NOTE?: string;
  [key: string]: any; 
}

export interface DuaCategory {
  ID: number;
  TITLE: string;
  category?: string;
  icon?: string;
  duas: Dua[];
}

export interface SurahSummary {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
}

export interface Ayah {
    number: number;
    text: string;
    numberInSurah: number;
    juz: number;
    manzil: number;
    page: number;
    ruku: number;
    hizbQuarter: number;
    sajda: boolean;
    audio?: string; // Added for audio url
    audioSecondary?: string[];
    surah?: { // Optional for search results
        number: number;
        name: string;
        englishName?: string;
        revelationType?: string;
        numberOfAyahs?: number;
    }
}

export interface Surah extends SurahSummary {
    ayahs: Ayah[];
}

export interface TafseerEdition {
    identifier: string;
    name: string;
    englishName: string;
    language: string;
    format: string;
}

export interface TafseerResponse {
    text: string;
    edition: TafseerEdition;
    surah: { number: number };
    numberInSurah: number;
}

export interface PrayerTimes {
    Fajr: string;
    Sunrise: string;
    Dhuhr: string;
    Asr: string;
    Maghrib: string;
    Isha: string;
    [key: string]: string;
}

export interface Khatmah {
    active: boolean;
    startDate: string | null;
    lastRead: { surah: number; ayah: number } | null;
    targetDays: number;
    history: { date: string, surah: number, ayah: number }[];
}

export interface Achievement {
    id: string;
    title: string;
    description: string;
    icon: string;
    unlocked: boolean;
}

export interface Profile {
  name: string;
  bio: string;
  totalCount: number; // Total count kept
  streak: number;     // Streak kept
  dailyGoal: number;
  joinDate?: string;
  profileImage?: string;
  coverImage?: string;
  instagramUsername?: string;
  instagramAccessToken?: string;
  tiktokUsername?: string;
  youtubeUsername?: string;
  twitterUsername?: string;
  quranNote?: {
    text: string;
    reciter: string;
    surahNumber?: number;
    ayahNumber?: number;
    reciterId?: string;
  };
  level: number;
  xp?: number;
  prayersCompleted?: number;
  city?: string;
  location?: { lat: number; lng: number };
  bookmarks?: Bookmark[];
  lastReadPage?: number;
  lastReadSurah?: number;
  lastReadAyah?: number;
  history: ActivityItem[];
  companion?: {
    name: string;
    personality: string;
    memory: string[];
    chatHistory: { role: 'user' | 'model'; parts: { text: string }[] }[];
  }
}

export interface AyahNote {
    surah: number;
    ayah: number;
    text: string;
    date: string;
}

export interface AyahHighlight {
    surah: number;
    ayah: number;
    color: string;
}

// New Bookmark Interface
export interface Bookmark {
    id: string;
    surah: number;
    ayah: number;
    page?: number;
    timestamp: string;
    label?: string;
}

export type PrayerMethod = 2 | 3 | 4 | 5 | 8 | 15;

export interface Settings {
    // General
    language: 'ar' | 'en';
    theme: Theme;
    appearanceMode: 'light' | 'dark' | 'auto';
    notificationsEnabled: boolean;
    timeFormat?: '12' | '24';
    
    // Worship
    vibration: boolean;
    soundEnabled: boolean;
    prayerMethod: PrayerMethod;
    dailyDhikrGoal: number;
    dailyQuranGoal: number; // pages
    
    // UI / Visuals
    fontSize: number;
    fontFamily: string;
    appFontFamily: string; // Global app font
    primaryColor: string; // Global accent color
    colorBlindnessMode?: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';
    appStyle: AppStyle; // New style picker
    appLayout: 'compact' | 'comfortable' | 'spacious'; // Global layout density
    readingMode: ReadingMode;
    quranTheme: 'light' | 'dark' | 'sepia' | 'black';
    showFloatingButtons: boolean;
    adaptiveView: boolean;
    
    // Home Screen
    showGreeting: boolean;
    showPrayerHero: boolean;
    
    // Advanced
    autoPlayAudio: boolean;
    highQualityAudio: boolean;
    tasbihDesign: 'classic' | 'zen' | 'beads';
    reducedMotion?: boolean;
    showFpsCounter?: boolean;
    glassmorphism: boolean; // Hidden Lab toggle
    fontScale: 'small' | 'normal' | 'large';
    tabBarStyle: 'classic' | 'floating' | 'minimal' | 'glass' | 'capsule_glass' | 'double_decker' | 'side_notch' | 'neural_gradient' | 'expandable' | 'collapsible' | 'separated';
    tabBarIconStyle: 'duotone' | 'outline' | 'filled' | 'minimalist';
    showProfileInTabBar?: boolean;
    animationSpeed: number;
    enableExperimentalAnimations: boolean;
    appIconStyle: 'modern' | 'classic' | 'geometric' | 'abstract';
    showDevStats: boolean;
    devStatsLevel: 'basic' | 'advanced' | 'expert';
    hapticIntensity: number;
    performanceMode: 'battery' | 'balanced' | 'high';
    developerMode: boolean;
    widgetEditMode?: boolean;
    widgetLayouts?: Record<string, WidgetInstance[]>; // New multi-section layout
    widgetLayout?: { id: string, size?: 'small' | 'medium' | 'large' | string, hidden?: boolean, order?: number, styleTheme?: 'default' | 'glass' | 'neon' | 'monochrome' | string }[]; // backward compatibility
    experimentalFeatures: string[];
    // Language & Numbers
    numberSystem: 'ar' | 'en';
    // Tab Bar Customization
    tabBarOrder: Tab[];
    tabBarCustomIcons: Record<string, string>;
    // Advanced Physics & Effects
    systemBlurAmount: number;
    // New Widget Effects System
    globalWidgetStyle: WidgetStyle;
    widgetGlassBlur: number;
    widgetGlassOpacity: number;
    widgetGlass?: number;
    widgetFrosted?: number;
    widgetBorderRadius: number;
    appCornerRadius?: number;
    widgetBorderIntensity?: number;
    enableWidgetGlow: boolean;
    enableWidgetBorderBeam: boolean;
    widgetHoverEffect: 'scale' | 'lift' | 'tilt' | 'none';
    showQuickThemes: boolean;
    prayerWidgetShape?: 'classic' | 'modern' | 'minimal' | 'neon' | 'calligraphy';
    prayerWidgetGradient?: boolean;
    prayerProximityPulse?: boolean;
    oledMode?: boolean;
    ramadanWidgetShape?: 'classic' | 'modern' | 'minimal' | 'neon' | 'calligraphy' | 'andalusian';
    hadithWidgetShape?: 'classic' | 'modern' | 'minimal' | 'neon';
    sectionsWidgetShape?: 'classic' | 'modern' | 'minimal' | 'neon';
    duaWidgetShape?: 'classic' | 'modern' | 'minimal' | 'neon' | 'andalusian';
    samsungNowBarEnabled?: boolean;
    nowBarDesignStyle?: 'golden_glow' | 'emerald_luxury' | 'deep_mystic' | 'glass_transparent';
    notificationDesignStyle?: 'elegant_compact' | 'vibrant_expanded' | 'aurora_glow' | 'classic_card';
    nowBarShowRemaining?: boolean;
    nowBarSoundAlert?: 'none' | 'beep' | 'athan_short' | 'chime';
    tabBarSize?: 'small' | 'medium' | 'large';
    hiddenTabs?: Tab[];
    tabBarBlur?: number;
    tabBarOpacity?: number;
    tabBarGlass?: number;
    tabBarFrosted?: number;
    tabBarBorderRadius?: number;
    tabBarBorderIntensity?: number;
    tabBarUseGradient?: boolean;
    tabBarPrimaryColor?: string;
    tabBarSecondaryColor?: string;
    tabBarGradientAngle?: number;
    unifyWidgetsStyle?: boolean;
    syncTabBarAndWidgets?: boolean;
    quickActionsStyle?: 'default' | 'classic_emerald' | 'minimal_glass' | 'neon_glow';
    hiddenQuickActions?: string[];
    globalBackgroundStyle?: 'default' | 'solid' | 'gradient' | 'image';
    globalBackgroundImage?: string;
    globalBackgroundBlur?: number;
    globalBackgroundOpacity?: number;
    globalBackgroundColor?: string;
    globalBackgroundGradient?: string;
    // Deep Location & High Altitude Settings
    autoDetectLocation?: boolean;
    asrJurisdiction?: 'standard' | 'hanafi';
    highAltitudeAdjustment?: boolean;
    highAltitudeFloors?: number;
    highLatitudeMethod?: 'none' | 'angle_based' | 'one_seventh' | 'middle_night';
    manualPrayerOffsets?: { fajr: number; sunrise: number; dhuhr: number; asr: number; maghrib: number; isha: number };
    autoAtmosphericSkyColors?: boolean;
    customFontScaleNumber?: number;
    // Accessibility & Onboarding
    colorblindMode?: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'monochrome';
    highContrastMode?: boolean;
    animationsEnabled?: boolean;
    hasCompletedOnboarding?: boolean;
    // New Advanced Settings (Granular Notifications, Privacy & Performance)
    batterySaverMode?: boolean;
    appLockEnabled?: boolean;
    appLockPin?: string;
    stealthMode?: boolean;
    privacyShield?: boolean;
    keepScreenAwake?: boolean;
    athanVoice?: 'makkah' | 'madinah' | 'quds' | 'soft_chime';
    notifyFajr?: boolean;
    notifyDhuhr?: boolean;
    notifyAsr?: boolean;
    notifyMaghrib?: boolean;
    notifyIsha?: boolean;
    notifyMorningDhikr?: boolean;
    notifyEveningDhikr?: boolean;
    notifyFridayKahf?: boolean;
    notifyQiyam?: boolean;
    autoDndPrayer?: boolean;
}

// --- New Tracking Interfaces ---
export interface ActivityItem {
    id: string;
    type: 'read' | 'listen' | 'tasbih' | 'dua' | 'prayer' | 'navigate' | 'action' | 'achievement' | 'audio' | 'search';
    target: string; // "Surah Al-Mulk" or "Ayah 5..."
    detail?: string; // "Time spent: 5 mins"
    timestamp: string; // ISO Date
    value?: number; // minutes or count
}

export interface QuranUserData {
    khatmah: Khatmah;
    highlights: Record<string, AyahHighlight>;
    notes: Record<string, AyahNote>;
    bookmarks: Bookmark[]; // Added bookmarks array
    history: ActivityItem[];
    stats: {
        totalReadingMinutes: number;
        totalListeningMinutes: number;
        surahsCompleted: number;
        ayahsRead: number;
    };
}

export interface Reciter {
    identifier: string;
    name: string;
    englishName: string;
    format: string;
    language: string;
}

// --- New Content Types ---
export interface NameOfAllah {
    id: number;
    arabic: string;
    transliteration: string;
    meaning: string;
}

export interface Hadith {
    id: number;
    arabic: string;
    source: string;
    category: string;
}

// --- Advanced Widget System Types ---
export type WidgetType = 'prayer' | 'quran' | 'counter' | 'date' | 'asma' | 'hadith' | 'mood' | 'dua' | 'actions' | 'stats';

// 6 Design Styles
export type WidgetStyle = 'glass' | 'midnight' | 'sunset' | 'minimalist' | 'neon' | 'bordered' | 'siri' | 'monochrome';

// 7 Sizes (Grid based: columns x rows)
// Base grid is 4 columns wide on mobile.
export type WidgetSize = 
    | '1x1' // Tiny Icon (1 col, 1 row)
    | '2x1' // Wide Small (2 col, 1 row)
    | '2x2' // Square Medium (2 col, 2 row) - Standard
    | '4x2' // Full Width Banner (4 col, 2 row)
    | '4x1' // Full Width Strip (4 col, 1 row)
    | '2x4' // Tall Tower (2 col, 4 row)
    | '4x4'; // Giant (4 col, 4 row)

export type ReadingMode = 'page' | 'scroll' | 'mushaf' | 'ayah';

export interface QuranReaderSettings {
    fontSize: number;
    fontFamily: string;
    theme: 'light' | 'dark' | 'sepia' | 'black';
    readingMode: ReadingMode;
    showFloatingButtons: boolean;
    adaptiveView: boolean; // For screen fit
}

export interface MP3QuranReciter {
    id: number;
    name: string;
    letter: string;
    moshaf: {
        id: number;
        name: string;
        server: string;
        surah_list: string;
    }[];
}

export interface WidgetInstance {
    id: string; // unique identifier
    type: WidgetType; // 'prayer', 'quran', 'counter', etc.
    style: WidgetStyle; // glass, neon...
    size: WidgetSize; // 1x1, 2x2, 4x2...
    order: number;
    hidden?: boolean;
    backgroundType?: 'theme' | 'color' | 'gradient' | 'image' | 'transparent';
    backgroundColor?: string;
    backgroundImage?: string;
    customOpacity?: number;
    customBlur?: number;
    customRadius?: number;
    data?: any; // For future customization specific to this instance
}
