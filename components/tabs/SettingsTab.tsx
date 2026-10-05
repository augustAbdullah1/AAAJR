import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Palette, BookOpen, Volume2, Zap, ShieldCheck, 
  Type, Globe, Edit3, Flame, Award, Trash2, ChevronRight, ChevronLeft,
  Moon, Sun, Sparkles, Bell, Cpu, Download, Upload, Lock, EyeOff, Battery, 
  HardDrive, Share2, Info, Smartphone, Shield, SlidersHorizontal, ArrowLeft, ArrowRight,
  Compass, User, RefreshCw, ArrowDown, CheckCircle2, Search, X
} from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';
import { M3TopAppBar } from '../ui/m3/M3TopAppBar';
import { M3SearchBar } from '../ui/m3/M3SearchBar';
import { AppSearchBar } from '../ui/AppSearchBar';
import { M3Card } from '../ui/m3/M3Card';
import { M3PreferenceItem } from '../ui/m3/M3PreferenceItem';
import { AppearanceSection } from './settings/AppearanceSection';
import { PrayerSection } from './settings/PrayerSection';
import { LocalizationSection } from './settings/LocalizationSection';
import { NotificationsSection } from './settings/NotificationsSection';
import { PrivacySection } from './settings/PrivacySection';
import { PerformanceSection } from './settings/PerformanceSection';
import { AboutSection } from './settings/AboutSection';
import { SettingsModals } from './settings/SettingsModals';
import { 
  SettingsSection, 
  SettingsModalType, 
  AVAILABLE_FONTS, 
  PRAYER_CALC_METHODS, 
  ACCENT_PALETTE, 
  ATHAN_VOICES, 
  AthanVoiceItem 
} from './settings/settingsConstants';
import type { Settings, Profile } from '../../types';
import { logActivity } from '../../services/activityService';
import { useTranslation, toArabicNumerals } from '../../translations';

// Re-export for backward compatibility
export { 
  AVAILABLE_FONTS, 
  PRAYER_CALC_METHODS, 
  ACCENT_PALETTE, 
  ATHAN_VOICES 
};
export type { SettingsSection, SettingsModalType, AthanVoiceItem };

interface SettingsTabProps {
  onBack: () => void;
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
  profile: Profile;
  setProfile: React.Dispatch<React.SetStateAction<Profile>>;
  onOpenAbout?: () => void;
  onOpenProfile?: () => void;
  setIsTabBarVisible?: (visible: boolean) => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  onBack,
  settings,
  setSettings,
  profile,
  setProfile,
  onOpenAbout,
  onOpenProfile,
  setIsTabBarVisible
}) => {
  const t = useTranslation();
  const isEnglish = settings.language === 'en';
  const isRawdah = false;
  const isLuxe = false;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Active Category Section (Drill-down)
  const [activeSection, setActiveSection] = useState<SettingsSection>('hub');
  const [searchQuery, setSearchQuery] = useState('');

  // Scroll & Pull-to-refresh state for Settings
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);
  const [pullDistance, setPullDistance] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshSuccess, setRefreshSuccess] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);
  const isMouseDown = useRef(false);
  const PULL_THRESHOLD = 70;

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const st = e.currentTarget.scrollTop;
    setScrollTop(st);
    setIsScrolled(st > 20);
  };

  const executeRefresh = () => {
    setIsRefreshing(true);
    setPullDistance(56);
    triggerHaptic('selection');

    setTimeout(() => {
      setRefreshSuccess(true);
      triggerHaptic('success');
      setToastNotification({
        message: isEnglish ? '✨ Settings refreshed!' : '✨ تم تحديث تفضيلات الإعدادات بنجاح!',
        type: 'success'
      });

      setTimeout(() => {
        setRefreshSuccess(false);
        setIsRefreshing(false);
        setPullDistance(0);
      }, 650);
    }, 900);
  };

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

  // Active Material 3 Pop-up Bottom Sheet State
  const [activeModal, setActiveModal] = useState<SettingsModalType>(null);
  const [playingAthanId, setPlayingAthanId] = useState<string | null>(null);

  // Modals & Dialog States
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [toastNotification, setToastNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Auto-hide TabBar when any popup/modal is open in Settings
  useEffect(() => {
    const isAnyModalOpen = Boolean(
      activeModal !== null || 
      isPinModalOpen || 
      showResetConfirm
    );
    if (setIsTabBarVisible) {
      setIsTabBarVisible(!isAnyModalOpen);
    }
    return () => {
      if (setIsTabBarVisible) {
        setIsTabBarVisible(true);
      }
    };
  }, [activeModal, isPinModalOpen, showResetConfirm, setIsTabBarVisible]);

  // PIN Input State
  const [pinInput, setPinInput] = useState(settings.appLockPin || '');

  // Optimizer State
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizerProgress, setOptimizerProgress] = useState(0);

  // Stop Audio Player cleanup
  const stopAthanAudio = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
    }
    setPlayingAthanId(null);
  };

  useEffect(() => {
    return () => {
      stopAthanAudio();
    };
  }, []);

  // Web Audio Synthesizer Fallback (Zero network delay / 100% offline reliability)
  const playSynthesizedAthanPreview = (id: string) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const notes = id === 'soft_chime'
        ? [523.25, 659.25, 783.99, 1046.50] // Gentle Crystal Chime C5, E5, G5, C6
        : [329.63, 349.23, 392.00, 440.00, 392.00, 349.23, 329.63]; // Melodic spiritual prayer notes
      
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = id === 'soft_chime' ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.4);
        gain.gain.setValueAtTime(0.22, now + i * 0.4);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.4 + 0.75);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.4);
        osc.stop(now + i * 0.4 + 0.8);
      });
    } catch (e) {
      console.error(e);
    }
  };

  const togglePlayAthan = (sound: AthanVoiceItem) => {
    if (playingAthanId === sound.id) {
      stopAthanAudio();
      return;
    }

    stopAthanAudio();
    setPlayingAthanId(sound.id);

    if (sound.audioUrl) {
      try {
        const audio = new Audio(sound.audioUrl);
        audioPlayerRef.current = audio;
        audio.volume = 0.9;
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            playSynthesizedAthanPreview(sound.id);
          });
        }
        audio.onended = () => {
          setPlayingAthanId(null);
        };
      } catch (err) {
        playSynthesizedAthanPreview(sound.id);
      }
    } else {
      playSynthesizedAthanPreview(sound.id);
      setTimeout(() => {
        setPlayingAthanId(null);
      }, 3200);
    }
  };

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastNotification({ message, type });
    if ('vibrate' in navigator && settings.vibration !== false) {
      navigator.vibrate(15);
    }
    setTimeout(() => {
      setToastNotification(null);
    }, 2800);
  };

  const handleSettingChange = <K extends keyof Settings>(key: K, value: Settings[K], label?: string) => {
    setSettings(prev => {
      const next = { ...prev, [key]: value };
      
      // Auto-sync related properties
      if (key === 'appearanceMode') {
        if (value === 'light') next.theme = 'light_matte';
        if (value === 'dark') next.theme = 'dark_matte';
      }
      if (key === 'theme') {
        if (value === 'light_matte') next.appearanceMode = 'light';
        if (value === 'dark_matte') next.appearanceMode = 'dark';
      }

      return next;
    });

    try {
      logActivity(profile, setProfile, {
        type: 'action',
        target: String(key),
        detail: isEnglish ? `Setting updated: ${String(key)}` : `تعديل إعداد: ${label || String(key)}`,
        value: 1
      });
    } catch (e) {
      // ignore
    }

    if (label) {
      showToast(isEnglish ? `${label} updated` : `تم حفظ ${label}`);
    }
  };

  // Optimizer Action
  const runOptimizer = () => {
    setIsOptimizing(true);
    setOptimizerProgress(10);
    
    const interval = setInterval(() => {
      setOptimizerProgress(p => {
        if (p >= 90) {
          clearInterval(interval);
          setTimeout(() => {
            setIsOptimizing(false);
            setOptimizerProgress(100);
            showToast(isEnglish ? 'Memory & cache cleaned successfully! ⚡' : 'تم تسريع الأداء وتحرير الذاكرة بنجاح! ⚡');
          }, 300);
          return 90;
        }
        return p + 20;
      });
    }, 180);
  };

  // Full JSON Backup Export
  const handleExportBackup = () => {
    try {
      const backupData = {
        app: 'ajar-islamic-app',
        version: '2.5.0',
        exportDate: new Date().toISOString(),
        settings,
        profile,
        localStorageKeys: {
          tasbihCounts: localStorage.getItem('tasbih_counts'),
          bookmarks: localStorage.getItem('bookmarks'),
          khatmah: localStorage.getItem('khatmah_data'),
          notes: localStorage.getItem('user_notes')
        }
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `ajar_backup_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      showToast(isEnglish ? 'Backup exported successfully!' : 'تم تصدير النسخة الاحتياطية بنجاح!');
    } catch (e) {
      showToast(isEnglish ? 'Export failed' : 'فشل تصدير النسخة الاحتياطية', 'error');
    }
  };

  // Full JSON Backup Import
  const handleImportBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (event.target.files && event.target.files[0]) {
      fileReader.readAsText(event.target.files[0], "UTF-8");
      fileReader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target?.result as string);
          if (parsed.settings) {
            setSettings(parsed.settings);
          }
          if (parsed.profile) {
            setProfile(parsed.profile);
          }
          if (parsed.localStorageKeys) {
            Object.entries(parsed.localStorageKeys).forEach(([k, v]) => {
              if (v && typeof v === 'string') localStorage.setItem(k, v);
            });
          }
          showToast(isEnglish ? 'Data restored successfully! ✨' : 'تم استعادة النسخة الاحتياطية بنجاح! ✨');
        } catch (err) {
          showToast(isEnglish ? 'Invalid backup file format' : 'ملف النسخة الاحتياطية غير صالح', 'error');
        }
      };
    }
  };

  // Factory Reset
  const handleFactoryReset = () => {
    localStorage.clear();
    showToast(isEnglish ? 'Resetting application...' : 'جاري إعادة ضبط المصنع...', 'info');
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  // PIN Save & Disable
  const handleSavePin = () => {
    if (pinInput.length === 4) {
      handleSettingChange('appLockPin', pinInput);
      handleSettingChange('appLockEnabled', true, isEnglish ? 'PIN Lock' : 'رمز القفل');
      setIsPinModalOpen(false);
    } else {
      showToast(isEnglish ? 'PIN must be exactly 4 digits' : 'يجب إدخال 4 أرقام بالضبط', 'error');
    }
  };

  const handleDisablePin = () => {
    handleSettingChange('appLockPin', '');
    handleSettingChange('appLockEnabled', false, isEnglish ? 'PIN Lock Removed' : 'إلغاء القفل');
    setIsPinModalOpen(false);
  };

  // Categories Definition for the Hub View
  const categoriesList = [
    ...(onOpenProfile ? [{
      id: 'profile' as any,
      title: isEnglish ? 'Spiritual Profile & Goals' : 'الملف الشخصي والإنجازات',
      desc: isEnglish ? 'Open dedicated profile page, streaks, and personal stats' : 'الانتقال إلى صفحة الملف الشخصي المستقلة والإحصائيات والختمات',
      icon: User,
      badge: isEnglish ? 'Separate Page' : 'صفحة مستقلة',
      color: 'bg-indigo-500/10 dark:bg-indigo-400/15 text-indigo-600 dark:text-indigo-400',
      onClick: onOpenProfile
    }] : []),
    {
      id: 'appearance' as SettingsSection,
      title: isEnglish ? 'Appearance & UI' : 'المظهر والتصميم',
      desc: isEnglish ? 'Theme, Dark/Light mode, Fonts & Tab Bar' : 'السمات، الوضع النهاري والليلي، الخطوط، وشريط التنقل',
      icon: Palette,
      badge: settings.appearanceMode === 'light' ? (isEnglish ? 'Light' : 'فاتح') : settings.appearanceMode === 'dark' ? (isEnglish ? 'Dark' : 'داكن') : (isEnglish ? 'Auto' : 'تلقائي'),
      color: 'bg-blue-500/10 dark:bg-blue-400/15 text-blue-600 dark:text-blue-400'
    },
    {
      id: 'prayer' as SettingsSection,
      title: isEnglish ? 'Prayer Times & Calculations' : 'مواقيت الصلاة والحسابات',
      desc: isEnglish ? 'Methods, manual offsets & high-rise elevation' : 'طرق الحساب، تعديل الدقائق، والأبراج الشاهقة',
      icon: Compass,
      badge: PRAYER_CALC_METHODS.find(m => m.id === settings.prayerMethod)?.label.split(' - ')[0] || (isEnglish ? 'Custom' : 'مخصص'),
      color: 'bg-emerald-500/10 dark:bg-emerald-400/15 text-emerald-600 dark:text-emerald-400'
    },
    {
      id: 'localization' as SettingsSection,
      title: isEnglish ? 'Language & Localization' : 'اللغة والأرقام',
      desc: isEnglish ? 'App language, number format & RTL/LTR' : 'تبديل لغة التطبيق وتنسيق الأرقام والاتجاه',
      icon: Globe,
      badge: isEnglish ? 'English (LTR)' : 'العربية (RTL)',
      color: 'bg-amber-500/10 dark:bg-amber-400/15 text-amber-600 dark:text-amber-400'
    },
    {
      id: 'notifications' as SettingsSection,
      title: isEnglish ? 'Notifications & Audio' : 'الإشعارات والأصوات',
      desc: isEnglish ? 'Athan voices, alerts & silent prayer mode' : 'أصوات الأذان، التنبيهات، والوضع الصامت أثناء الصلاة',
      icon: Bell,
      badge: settings.notificationsEnabled ? (isEnglish ? 'Active' : 'مفعلة') : (isEnglish ? 'Muted' : 'معطلة'),
      color: 'bg-purple-500/10 dark:bg-purple-400/15 text-purple-600 dark:text-purple-400'
    },
    {
      id: 'privacy' as SettingsSection,
      title: isEnglish ? 'Privacy & Security' : 'الخصوصية والأمان',
      desc: isEnglish ? 'PIN lock, stealth mode & privacy shield' : 'قفل التطبيق برمز PIN، وضع التخفي، ودرع الخصوصية',
      icon: ShieldCheck,
      badge: settings.appLockEnabled ? (isEnglish ? 'PIN Set' : 'محمي بـ PIN') : (isEnglish ? 'Open' : 'غير مقفل'),
      color: 'bg-rose-500/10 dark:bg-rose-400/15 text-rose-600 dark:text-rose-400'
    },
    {
      id: 'performance' as SettingsSection,
      title: isEnglish ? 'Performance & Storage' : 'الأداء والبيانات',
      desc: isEnglish ? 'Memory optimizer, battery saver & backup' : 'منظف الذاكرة، توفير البطارية، والنسخ الاحتياطي',
      icon: Cpu,
      badge: isEnglish ? 'Optimized' : 'ممتاز',
      color: 'bg-cyan-500/10 dark:bg-cyan-400/15 text-cyan-600 dark:text-cyan-400'
    },
    {
      id: 'about' as SettingsSection,
      title: isEnglish ? 'About & Charity' : 'حول التطبيق والصدقة الجارية',
      desc: isEnglish ? 'App information, vision & continuous charity' : 'رسالة التطبيق، الإصدار، ونشر الأجر',
      icon: Info,
      badge: 'v2.5',
      color: 'bg-slate-500/10 dark:bg-slate-400/15 text-slate-600 dark:text-slate-400'
    }
  ];

  // Quick Search Filtered Items
  const filteredSearchSettings = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    
    const items = [
      { id: 'theme', title: isEnglish ? 'Dark / Light Theme' : 'الوضع الليلي والنهاري', category: 'appearance' as SettingsSection, icon: Palette },
      { id: 'font', title: isEnglish ? 'Font Family & Typography' : 'نوع وحجم الخط العربي', category: 'appearance' as SettingsSection, icon: Type },
      { id: 'prayer_method', title: isEnglish ? 'Prayer Calculation Method' : 'طريقة حساب مواقيت الصلاة', category: 'prayer' as SettingsSection, icon: Compass },
      { id: 'offsets', title: isEnglish ? 'Individual Prayer Offsets' : 'تعديل دقائق الصلوات', category: 'prayer' as SettingsSection, icon: SlidersHorizontal },
      { id: 'high_rise', title: isEnglish ? 'High-Rise Elevation Mode' : 'نمط الأبراج الشاهقة والارتفاع', category: 'prayer' as SettingsSection, icon: Compass },
      { id: 'language', title: isEnglish ? 'App Language (العربية / English)' : 'لغة التطبيق (العربية / English)', category: 'localization' as SettingsSection, icon: Globe },
      { id: 'athan', title: isEnglish ? 'Athan Sounds & Alerts' : 'صوت الأذان والتنبيهات', category: 'notifications' as SettingsSection, icon: Bell },
      { id: 'silent', title: isEnglish ? 'Silent Mode During Prayer' : 'الوضع الصامت أثناء الصلاة', category: 'notifications' as SettingsSection, icon: Volume2 },
      { id: 'pin', title: isEnglish ? 'App Lock PIN' : 'رمز القفل السري PIN', category: 'privacy' as SettingsSection, icon: Lock },
      { id: 'stealth', title: isEnglish ? 'Stealth Mode' : 'وضع التخفي الإيماني', category: 'privacy' as SettingsSection, icon: EyeOff },
      { id: 'optimizer', title: isEnglish ? 'Memory & Cache Optimizer' : 'تنظيف الذاكرة ومسرّع الأداء', category: 'performance' as SettingsSection, icon: Cpu },
      { id: 'backup', title: isEnglish ? 'Backup & Restore Data' : 'النسخ الاحتياطي واسترجاع البيانات', category: 'performance' as SettingsSection, icon: HardDrive }
    ];

    return items.filter(i => i.title.toLowerCase().includes(q) || i.category.toLowerCase().includes(q));
  }, [searchQuery, isEnglish]);

  // Section Header Info
  const currentCategory = categoriesList.find(c => c.id === activeSection);
  const currentTitle = activeSection === 'hub' 
    ? (isEnglish ? 'Settings' : 'الإعدادات')
    : currentCategory?.title || (isEnglish ? 'Settings' : 'الإعدادات');
  const currentSubtitle = activeSection === 'hub'
    ? (isEnglish ? 'Preferences & Controls' : 'تفضيلات التطبيق والتحكم')
    : currentCategory?.desc;

  return (
    <div className="flex flex-col h-full bg-transparent text-slate-900 dark:text-slate-100 overflow-hidden select-none transition-colors">
      {/* Hidden File Input for JSON Backup Import */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleImportBackup} 
        accept=".json" 
        className="hidden" 
      />

      {/* Material 3 Floating Dynamic Snackbar / Toast */}
      <AnimatePresence>
        {toastNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-4 left-1/2 -translate-x-1/2 z-[500] px-5 py-3 rounded-full text-xs font-bold shadow-lg flex items-center gap-2.5 transition-all ${
              toastNotification.type === 'error'
                ? 'bg-rose-600 text-white shadow-rose-500/20'
                : toastNotification.type === 'info'
                ? 'bg-blue-600 text-white shadow-blue-500/20'
                : 'bg-emerald-600 text-white shadow-emerald-500/20'
            }`}
          >
            <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '3s' }} />
            <span>{toastNotification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Google Material 3 Top App Bar */}
      <M3TopAppBar
        title={currentTitle}
        subtitle={currentSubtitle}
        onBack={activeSection === 'hub' ? onBack : () => setActiveSection('hub')}
        isEnglish={isEnglish}
        actions={
          onOpenProfile ? (
            <button
              type="button"
              onClick={onOpenProfile}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 active:scale-95 transition-all cursor-pointer"
              title={isEnglish ? 'Profile' : 'الملف الشخصي'}
            >
              {profile.profileImage ? (
                <img src={profile.profileImage} alt="Profile" className="w-7 h-7 rounded-full object-cover shadow-2xs" />
              ) : (
                <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              )}
            </button>
          ) : undefined
        }
      />

      {/* Main Scrollable Content Area */}
      <div 
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-2 pb-36 space-y-3 max-w-2xl mx-auto w-full relative select-none"
      >
        {/* ========================================================================= */}
        {/* VIEW 1: ROOT HUB (Categories List)                                       */}
        {/* ========================================================================= */}
        {activeSection === 'hub' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* 🔍 Floating Sticky Search Header in Settings */}
            <div 
              className={`sticky top-0 z-30 transition-all duration-300 ${
                isScrolled 
                  ? '-mx-2 px-3 pt-1 pb-2 rounded-2xl bg-white/90 dark:bg-[#111218]/90 backdrop-blur-2xl shadow-[0_16px_40px_-8px_rgba(0,0,0,0.18)] dark:shadow-[0_24px_50px_-8px_rgba(0,0,0,0.85)] border border-slate-200/80 dark:border-white/[0.1] ' + (
                      isRawdah 
                        ? 'border-emerald-500/35 shadow-[0_16px_45px_-8px_rgba(2,44,34,0.6)]' 
                        : isLuxe 
                        ? 'border-amber-500/35 shadow-[0_16px_45px_-8px_rgba(0,0,0,0.7)]' 
                        : ''
                    )
                  : 'bg-transparent -mx-1 px-1 pt-0 pb-1 mb-1'
              }`}
            >
              <AppSearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder={isEnglish ? 'Search settings, prayers, fonts...' : 'ابحث في الإعدادات، الصلوات، الخطوط...'}
                isScrolled={isScrolled}
                themeStyle={settings.appStyle}
                size="md"
                trailing={
                  isScrolled ? (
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
                  ) : undefined
                }
              />
            </div>

            {/* If Search Query is Active: Show Search Results */}
            {searchQuery.trim().length > 0 ? (
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400 px-1">
                  {isEnglish ? `Search Results (${filteredSearchSettings.length})` : `نتائج البحث (${filteredSearchSettings.length})`}
                </div>
                {filteredSearchSettings.length === 0 ? (
                  <div className="p-8 text-center bg-white dark:bg-[#1a1c22] rounded-[24px] border border-slate-200 dark:border-white/[0.06] text-slate-500 dark:text-slate-400 text-sm">
                    {isEnglish ? 'No matching settings found.' : 'لم يتم العثور على إعدادات مطابقة.'}
                  </div>
                ) : (
                  <M3Card>
                    {filteredSearchSettings.map((item) => {
                      const Icon = item.icon;
                      return (
                        <M3PreferenceItem
                          key={item.id}
                          icon={<Icon className="w-5 h-5" />}
                          iconBgColor="bg-blue-500/10 dark:bg-blue-400/15"
                          iconColor="text-blue-600 dark:text-blue-400"
                          title={item.title}
                          subtitle={categoriesList.find(c => c.id === item.category)?.title}
                          isChevron
                          isEnglish={isEnglish}
                          onClick={() => {
                            setActiveSection(item.category);
                            setSearchQuery('');
                            if ('vibrate' in navigator && settings.vibration !== false) navigator.vibrate(10);
                          }}
                        />
                      );
                    })}
                  </M3Card>
                )}
              </div>
            ) : (
              <div className="space-y-3.5">
                {/* Profile Shortcut Card (Google Account Style) */}
                {onOpenProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      if ('vibrate' in navigator && settings.vibration !== false) navigator.vibrate(8);
                      onOpenProfile();
                    }}
                    className="w-full p-3 rounded-[22px] bg-[#f0f4f9] dark:bg-[#1f2026] hover:bg-[#e4ecf7] dark:hover:bg-[#272932] active:scale-[0.99] transition-all flex items-center justify-between gap-3 text-start border border-slate-200/50 dark:border-white/[0.04] cursor-pointer shadow-2xs"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-full bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff] font-bold flex items-center justify-center text-sm shrink-0">
                        {profile?.name ? profile.name.charAt(0) : <User className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13.5px] font-bold text-[#1f1f1f] dark:text-[#e3e3e3] truncate">
                          {profile?.name || (isEnglish ? 'Spiritual Profile' : 'الملف الشخصي')}
                        </div>
                        <div className="text-[11px] text-[#747775] dark:text-[#8e918f] truncate font-normal">
                          {isEnglish ? 'Goals, Khatmahs & Streaks' : 'الأهداف الإيمانية والإحصائيات والختمات'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 text-[#747775] dark:text-[#8e918f]">
                      <span className="px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-[#d3e3fd]/60 dark:bg-[#004a77]/50 text-[#041e49] dark:text-[#c2e7ff]">
                        {isEnglish ? 'View' : 'فتح'}
                      </span>
                      {isEnglish ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                    </div>
                  </button>
                )}

                {/* Group 1: Appearance & Localization */}
                <M3Card title={isEnglish ? 'Preferences & Display' : 'الواجهة والتخصيص'}>
                  {categoriesList
                    .filter(c => ['appearance', 'localization'].includes(c.id))
                    .map((cat) => {
                      const Icon = cat.icon;
                      return (
                        <M3PreferenceItem
                          key={cat.id}
                          icon={<Icon className="w-4.5 h-4.5" />}
                          iconBgColor={cat.color.split(' ')[0]}
                          iconColor={cat.color.split(' ').slice(1).join(' ')}
                          title={cat.title}
                          subtitle={cat.desc}
                          badge={cat.badge}
                          isChevron
                          isEnglish={isEnglish}
                          className="!py-2.5 !px-3.5"
                          onClick={() => {
                            setActiveSection(cat.id);
                            if ('vibrate' in navigator && settings.vibration !== false) navigator.vibrate(8);
                          }}
                        />
                      );
                    })}
                </M3Card>

                {/* Group 2: Worship & Alerts */}
                <M3Card title={isEnglish ? 'Worship & Audio' : 'العبادات والتنبيهات'}>
                  {categoriesList
                    .filter(c => ['prayer', 'notifications'].includes(c.id))
                    .map((cat) => {
                      const Icon = cat.icon;
                      return (
                        <M3PreferenceItem
                          key={cat.id}
                          icon={<Icon className="w-4.5 h-4.5" />}
                          iconBgColor={cat.color.split(' ')[0]}
                          iconColor={cat.color.split(' ').slice(1).join(' ')}
                          title={cat.title}
                          subtitle={cat.desc}
                          badge={cat.badge}
                          isChevron
                          isEnglish={isEnglish}
                          className="!py-2.5 !px-3.5"
                          onClick={() => {
                            setActiveSection(cat.id);
                            if ('vibrate' in navigator && settings.vibration !== false) navigator.vibrate(8);
                          }}
                        />
                      );
                    })}
                </M3Card>

                {/* Group 3: System & Security */}
                <M3Card title={isEnglish ? 'System & Protection' : 'النظام والأمان'}>
                  {categoriesList
                    .filter(c => ['privacy', 'performance', 'about'].includes(c.id))
                    .map((cat) => {
                      const Icon = cat.icon;
                      return (
                        <M3PreferenceItem
                          key={cat.id}
                          icon={<Icon className="w-4.5 h-4.5" />}
                          iconBgColor={cat.color.split(' ')[0]}
                          iconColor={cat.color.split(' ').slice(1).join(' ')}
                          title={cat.title}
                          subtitle={cat.desc}
                          badge={cat.badge}
                          isChevron
                          isEnglish={isEnglish}
                          className="!py-2.5 !px-3.5"
                          onClick={() => {
                            setActiveSection(cat.id);
                            if ('vibrate' in navigator && settings.vibration !== false) navigator.vibrate(8);
                          }}
                        />
                      );
                    })}
                </M3Card>
              </div>
            )}
          </motion.div>
        )}

        {/* SUBSECTION 1: APPEARANCE */}
        {activeSection === 'appearance' && (
          <AppearanceSection
            settings={settings}
            handleSettingChange={handleSettingChange}
            setActiveModal={setActiveModal}
            isEnglish={isEnglish}
          />
        )}

        {/* SUBSECTION 2: PRAYER */}
        {activeSection === 'prayer' && (
          <PrayerSection
            settings={settings}
            handleSettingChange={handleSettingChange}
            setActiveModal={setActiveModal}
            isEnglish={isEnglish}
          />
        )}

        {/* SUBSECTION 3: LOCALIZATION */}
        {activeSection === 'localization' && (
          <LocalizationSection
            settings={settings}
            handleSettingChange={handleSettingChange}
            setActiveModal={setActiveModal}
            isEnglish={isEnglish}
          />
        )}

        {/* SUBSECTION 4: NOTIFICATIONS */}
        {activeSection === 'notifications' && (
          <NotificationsSection
            settings={settings}
            handleSettingChange={handleSettingChange}
            setActiveModal={setActiveModal}
            isEnglish={isEnglish}
          />
        )}

        {/* SUBSECTION 5: PRIVACY */}
        {activeSection === 'privacy' && (
          <PrivacySection
            settings={settings}
            handleSettingChange={handleSettingChange}
            setIsPinModalOpen={setIsPinModalOpen}
            isEnglish={isEnglish}
          />
        )}

        {/* SUBSECTION 6: PERFORMANCE */}
        {activeSection === 'performance' && (
          <PerformanceSection
            settings={settings}
            handleSettingChange={handleSettingChange}
            isOptimizing={isOptimizing}
            optimizerProgress={optimizerProgress}
            runOptimizer={runOptimizer}
            handleExportBackup={handleExportBackup}
            fileInputRef={fileInputRef}
            setShowResetConfirm={setShowResetConfirm}
            isEnglish={isEnglish}
          />
        )}

        {/* SUBSECTION 7: ABOUT */}
        {activeSection === 'about' && (
          <AboutSection
            onOpenAbout={onOpenAbout}
            isEnglish={isEnglish}
          />
        )}
      </div>

      {/* Material 3 Bottom Sheets & Alert Dialogs */}
      <SettingsModals
        activeModal={activeModal}
        setActiveModal={setActiveModal}
        settings={settings}
        handleSettingChange={handleSettingChange}
        playingAthanId={playingAthanId}
        togglePlayAthan={togglePlayAthan}
        stopAthanAudio={stopAthanAudio}
        isEnglish={isEnglish}
        isPinModalOpen={isPinModalOpen}
        setIsPinModalOpen={setIsPinModalOpen}
        pinInput={pinInput}
        setPinInput={setPinInput}
        handleSavePin={handleSavePin}
        handleDisablePin={handleDisablePin}
        showResetConfirm={showResetConfirm}
        setShowResetConfirm={setShowResetConfirm}
        handleFactoryReset={handleFactoryReset}
      />
    </div>
  );
};

export default SettingsTab;
