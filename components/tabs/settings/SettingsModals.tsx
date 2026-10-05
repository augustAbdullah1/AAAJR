import React from 'react';
import { 
  X, Check, Play, Square, Volume2, Sparkles, Sun, Moon, Smartphone, 
  Type, Palette, Compass, SlidersHorizontal, Globe, Lock, AlertTriangle 
} from 'lucide-react';
import { M3BottomSheet } from '../../ui/m3/M3BottomSheet';
import { Portal } from '../../ui/Portal';
import { 
  SettingsModalType, 
  AVAILABLE_FONTS, 
  PRAYER_CALC_METHODS, 
  ACCENT_PALETTE, 
  ATHAN_VOICES, 
  AthanVoiceItem 
} from './settingsConstants';
import type { Settings } from '../../../types';

interface SettingsModalsProps {
  activeModal: SettingsModalType;
  setActiveModal: (modal: SettingsModalType) => void;
  settings: Settings;
  handleSettingChange: (key: keyof Settings, value: any, label?: string) => void;
  playingAthanId: string | null;
  togglePlayAthan: (sound: AthanVoiceItem) => void;
  stopAthanAudio: () => void;
  isEnglish: boolean;
  // Dialog 2: PIN
  isPinModalOpen: boolean;
  setIsPinModalOpen: (open: boolean) => void;
  pinInput: string;
  setPinInput: (pin: string) => void;
  handleSavePin: () => void;
  handleDisablePin: () => void;
  // Dialog 3: Factory Reset
  showResetConfirm: boolean;
  setShowResetConfirm: (open: boolean) => void;
  handleFactoryReset: () => void;
}

export const SettingsModals: React.FC<SettingsModalsProps> = ({
  activeModal,
  setActiveModal,
  settings,
  handleSettingChange,
  playingAthanId,
  togglePlayAthan,
  stopAthanAudio,
  isEnglish,
  isPinModalOpen,
  setIsPinModalOpen,
  pinInput,
  setPinInput,
  handleSavePin,
  handleDisablePin,
  showResetConfirm,
  setShowResetConfirm,
  handleFactoryReset
}) => {
  const getModalTitle = () => {
    switch (activeModal) {
      case 'athan': return isEnglish ? 'Athan Audio Voices' : 'أصوات الأذان والتنبيه';
      case 'theme_style': return isEnglish ? 'Select App Theme' : 'اختر السمة والمظهر العام';
      case 'lighting': return isEnglish ? 'Select Lighting Mode' : 'اختر وضع الإضاءة';
      case 'font': return isEnglish ? 'Select Arabic Font' : 'اختر خط التطبيق الفاخر';
      case 'accent_color': return isEnglish ? 'Select Accent Color' : 'اختر اللون التمييزي';
      case 'prayer_method': return isEnglish ? 'Prayer Calculation Method' : 'طريقة حساب مواقيت الصلاة';
      case 'asr_school': return isEnglish ? 'Asr Juristic Method' : 'مذهب حساب صلاة العصر';
      case 'language': return isEnglish ? 'Application Language' : 'لغة واجهة التطبيق';
      case 'number_system': return isEnglish ? 'Number Format' : 'تنسيق لغة الأرقام';
      default: return '';
    }
  };

  const getModalSubtitle = () => {
    switch (activeModal) {
      case 'athan': return isEnglish ? 'Listen to live previews and choose your favorite Athan' : 'استمع لتلاوات الأذان العذبة واختر مؤذنك المفضل';
      case 'theme_style': return isEnglish ? 'Choose between Classic Original and Minimal UI Kit 3D' : 'اختر بين النمط الأصلي الكلاسيكي أو المينيمال 3D المجسم';
      case 'lighting': return isEnglish ? 'Choose Dark OLED, Crisp Light, or System follow' : 'اختر بين الليلي الفاخر، النهاري الناصع، أو تلقائي';
      case 'font': return isEnglish ? 'Customized for Quranic reading & visual comfort' : 'خطوط عربية مصممة للراحة البصرية وقراءة القرآن';
      case 'accent_color': return isEnglish ? 'Personalize button & highlight tones' : 'تخصيص ألوان الأزرار والتوهج';
      case 'prayer_method': return isEnglish ? 'Astronomical calculations for your country' : 'الحسابات الفلكية المعتمدة لبلدك';
      case 'asr_school': return isEnglish ? 'Shadow calculation rule for Asr prayer' : 'تحديد وقت صلاة العصر حسب المذهب';
      case 'language': return isEnglish ? 'Change layout & language direction' : 'تغيير اللغة والاتجاه فوراً';
      case 'number_system': return isEnglish ? 'Eastern Arabic vs Western Latin' : 'الأرقام المشرقية أو اللاتينية';
      default: return '';
    }
  };

  const getModalIcon = () => {
    switch (activeModal) {
      case 'athan': return <Volume2 className="w-5 h-5" />;
      case 'theme_style': return <Sparkles className="w-5 h-5" />;
      case 'lighting': return <Sun className="w-5 h-5" />;
      case 'font': return <Type className="w-5 h-5" />;
      case 'accent_color': return <Palette className="w-5 h-5" />;
      case 'prayer_method': return <Compass className="w-5 h-5" />;
      case 'asr_school': return <SlidersHorizontal className="w-5 h-5" />;
      case 'language': return <Globe className="w-5 h-5" />;
      case 'number_system': return <Globe className="w-5 h-5" />;
      default: return null;
    }
  };

  const closeModal = () => {
    stopAthanAudio();
    setActiveModal(null);
  };

  return (
    <>
      {/* UNIVERSAL MATERIAL 3 BOTTOM SHEET */}
      <M3BottomSheet
        isOpen={activeModal !== null}
        onClose={closeModal}
        title={getModalTitle()}
        subtitle={getModalSubtitle()}
        icon={getModalIcon()}
      >
        {/* 1. ATHAN VOICES */}
        {activeModal === 'athan' && (
          <div className="space-y-2.5">
            {ATHAN_VOICES.map((sound) => {
              const isSelected = (settings.athanVoice || 'makkah') === sound.id;
              const isPlaying = playingAthanId === sound.id;

              return (
                <div
                  key={sound.id}
                  className={`p-3.5 rounded-[20px] border transition-all flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'border-blue-500 bg-blue-500/10 dark:bg-blue-500/20 shadow-xs'
                      : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  {/* Play Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePlayAthan(sound);
                    }}
                    className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-90 shrink-0 ${
                      isPlaying
                        ? 'bg-blue-600 text-white shadow-md animate-pulse'
                        : 'bg-blue-500/15 dark:bg-blue-500/25 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white'
                    }`}
                  >
                    {isPlaying ? (
                      <Square className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </button>

                  {/* Sound Info */}
                  <button
                    type="button"
                    onClick={() => {
                      handleSettingChange('athanVoice', sound.id, isEnglish ? 'Athan Voice' : 'صوت الأذان');
                      if ('vibrate' in navigator && settings.vibration !== false) navigator.vibrate(12);
                    }}
                    className="flex-1 text-start cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {isEnglish ? sound.labelEn : sound.label}
                      </span>
                      {sound.isSynthesized && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400">
                          {isEnglish ? 'Chime' : 'رنين'}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                      {isEnglish ? sound.muadhinEn : sound.muadhin}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {isEnglish ? sound.descEn : sound.desc}
                    </div>
                  </button>

                  {/* M3 Radio Check */}
                  <button
                    type="button"
                    onClick={() => {
                      handleSettingChange('athanVoice', sound.id, isEnglish ? 'Athan Voice' : 'صوت الأذان');
                      if ('vibrate' in navigator && settings.vibration !== false) navigator.vibrate(12);
                    }}
                    className="shrink-0 p-1"
                  >
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        isSelected
                          ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                          : 'border-slate-300 dark:border-zinc-600'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* 2. THEME STYLE */}
        {activeModal === 'theme_style' && (
          <div className="space-y-2.5">
            {[
              {
                id: 'main',
                title: isEnglish ? 'Main Theme' : 'الثيم الرئيسي',
                desc: isEnglish 
                  ? 'Clean, balanced, modern Material 3 app aesthetic' 
                  : 'المظهر الرئيسي الأنيق والمتناسق للتطبيق بتصميم عصري وخفيف',
                icon: '✨',
                badge: isEnglish ? 'Standard' : 'الأساسي'
              }
            ].map((item) => {
              const isSelected = true;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    handleSettingChange('appStyle', item.id as any, isEnglish ? 'Theme Style' : 'السمة والمظهر');
                    closeModal();
                  }}
                  className={`w-full p-4 rounded-[22px] border text-start transition-all flex items-center justify-between cursor-pointer active:scale-98 border-blue-500 bg-blue-500/15 dark:bg-blue-500/20 text-slate-900 dark:text-white shadow-md ring-1 ring-blue-500/40`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl p-2.5 rounded-[16px] bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 shadow-xs">
                      {item.icon}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</span>
                        {item.badge && (
                          <span className="text-[10px] font-black px-2 py-0.2 rounded-full border bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">{item.desc}</div>
                    </div>
                  </div>
                  <div className="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 border-blue-600 bg-blue-600 text-white">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* 3. LIGHTING MODE */}
        {activeModal === 'lighting' && (
          <div className="space-y-2.5">
            {[
              { id: 'dark', label: isEnglish ? 'Deep OLED Dark Mode' : 'الوضع الليلي الداكن OLED', icon: Moon, desc: isEnglish ? 'True pitch black, high contrast, saves battery' : 'سواد عميق مريح للعين ويوفر طاقة الشاشة' },
              { id: 'light', label: isEnglish ? 'Crisp Light Mode' : 'الوضع النهاري الفاتح', icon: Sun, desc: isEnglish ? 'Crisp, bright white with balanced contrast' : 'سطوع ناصع عالي التباين ووضوح فائق تحت أشعة الشمس' },
              { id: 'auto', label: isEnglish ? 'System Auto Mode' : 'تلقائي حسب نظام الهاتف', icon: Smartphone, desc: isEnglish ? 'Switches automatically with your device settings' : 'يتغير تلقائياً مع إعدادات جهازك ليلاً ونهاراً' },
            ].map((mode) => {
              const Icon = mode.icon;
              const isSelected = (settings.appearanceMode || 'dark') === mode.id;

              return (
                <button
                  key={mode.id}
                  onClick={() => {
                    handleSettingChange('appearanceMode', mode.id as any, isEnglish ? 'Lighting Mode' : 'وضع الإضاءة');
                    closeModal();
                  }}
                  className={`w-full p-4 rounded-[22px] border text-start transition-all flex items-center justify-between cursor-pointer active:scale-98 ${
                    isSelected
                      ? 'border-amber-500 bg-amber-500/10 dark:bg-amber-500/20 text-slate-900 dark:text-white shadow-sm'
                      : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-[16px] bg-amber-500/15 text-amber-600 dark:text-amber-400">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">{mode.label}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{mode.desc}</div>
                    </div>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-amber-500 bg-amber-500 text-white' : 'border-slate-300 dark:border-zinc-600'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* 4. APP FONTS */}
        {activeModal === 'font' && (
          <div className="space-y-2.5">
            {AVAILABLE_FONTS.map((f) => {
              const isSelected = (settings.appFontFamily || 'Thmanyah') === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => {
                    handleSettingChange('appFontFamily', f.id, isEnglish ? 'Font Family' : 'نوع الخط');
                    closeModal();
                  }}
                  className={`w-full p-3.5 rounded-[20px] border text-start transition-all flex items-center justify-between cursor-pointer active:scale-98 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-500/10 dark:bg-indigo-500/20 text-slate-900 dark:text-white font-bold shadow-xs'
                      : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{isEnglish ? f.nameEn : f.name}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-400">
                        {isEnglish ? f.badgeEn : f.badge}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-serif">
                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                    </div>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 dark:border-zinc-600'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* 5. ACCENT COLOR */}
        {activeModal === 'accent_color' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {ACCENT_PALETTE.map((c) => {
              const isSelected = (settings.primaryColor || '#3b82f6') === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    handleSettingChange('primaryColor', c.id, isEnglish ? 'Accent Color' : 'اللون التمييزي');
                    closeModal();
                  }}
                  className={`p-3.5 rounded-[20px] border text-start transition-all flex items-center gap-3 cursor-pointer active:scale-95 ${
                    isSelected
                      ? 'border-blue-500 bg-blue-500/10 dark:bg-blue-500/20 text-slate-900 dark:text-white font-bold shadow-xs'
                      : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <div 
                    className="w-7 h-7 rounded-[12px] shadow-sm border border-white/30 shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: c.id }}
                  >
                    {isSelected && <Check className="w-4 h-4 text-white drop-shadow" />}
                  </div>
                  <div className="text-xs font-bold truncate">
                    {isEnglish ? c.nameEn : c.nameAr}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* 6. PRAYER METHOD */}
        {activeModal === 'prayer_method' && (
          <div className="space-y-2.5">
            {PRAYER_CALC_METHODS.map((m) => {
              const isSelected = settings.prayerMethod === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    handleSettingChange('prayerMethod', m.id, isEnglish ? 'Prayer Method' : 'طريقة الحساب');
                    closeModal();
                  }}
                  className={`w-full p-3.5 rounded-[20px] border text-start transition-all flex items-center justify-between cursor-pointer active:scale-98 ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-800 dark:text-white shadow-xs font-bold'
                      : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">{isEnglish ? m.labelEn : m.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{isEnglish ? m.descEn : m.desc}</div>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 dark:border-zinc-600'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* 7. ASR SCHOOL */}
        {activeModal === 'asr_school' && (
          <div className="space-y-2.5">
            {[
              { id: 'standard', label: isEnglish ? 'Standard (Shafi/Maliki/Hanbali)' : 'جمهور العلماء (الشافعي والمالكي والحنبلي)', desc: isEnglish ? 'Asr starts when an object shadow equals its height (1x shadow)' : 'يدخل وقت العصر إذا صار ظل كل شيء مثله سوى ظل الزوال' },
              { id: 'hanafi', label: isEnglish ? 'Hanafi School' : 'المذهب الحنفي', desc: isEnglish ? 'Asr starts when an object shadow equals twice its height (2x shadow)' : 'يدخل وقت العصر إذا صار ظل كل شيء مثليه سوى ظل الزوال' },
            ].map((j) => {
              const isSelected = (settings.asrJurisdiction || 'standard') === j.id;
              return (
                <button
                  key={j.id}
                  onClick={() => {
                    handleSettingChange('asrJurisdiction', j.id as any, isEnglish ? 'Asr Juristic' : 'مذهب العصر');
                    closeModal();
                  }}
                  className={`w-full p-4 rounded-[22px] border text-start transition-all flex items-center justify-between cursor-pointer active:scale-98 ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-800 dark:text-white shadow-xs font-bold'
                      : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{j.label}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">{j.desc}</div>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 dark:border-zinc-600'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* 8. APPLICATION LANGUAGE */}
        {activeModal === 'language' && (
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'ar', label: 'العربية (RTL)', flag: '🇸🇦', desc: 'اللغة العربية الأصيلة' },
              { id: 'en', label: 'English (LTR)', flag: '🇬🇧', desc: 'Global English Interface' }
            ].map((lang) => {
              const isSelected = settings.language === lang.id;
              return (
                <button
                  key={lang.id}
                  onClick={() => {
                    handleSettingChange('language', lang.id, lang.label);
                    closeModal();
                  }}
                  className={`p-4 rounded-[22px] border text-center transition-all cursor-pointer active:scale-95 flex flex-col items-center gap-2 ${
                    isSelected
                      ? 'border-blue-500 bg-blue-500/10 dark:bg-blue-500/20 text-slate-900 dark:text-white font-bold shadow-xs'
                      : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="text-3xl">{lang.flag}</span>
                  <div className="text-sm font-bold">{lang.label}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{lang.desc}</div>
                </button>
              );
            })}
          </div>
        )}

        {/* 9. NUMBER DISPLAY SYSTEM */}
        {activeModal === 'number_system' && (
          <div className="space-y-2.5">
            {[
              { id: 'ar', label: isEnglish ? 'Eastern Arabic Numerals (١، ٢، ٣)' : 'أرقام مشرقية عربية (١، ٢، ٣)', desc: isEnglish ? 'Traditional Arabic number formatting' : 'التنسيق التراثي للأرقام في العالم العربي' },
              { id: 'en', label: isEnglish ? 'Western Latin Numerals (1, 2, 3)' : 'أرقام غربية لاتينية (1, 2, 3)', desc: isEnglish ? 'Standard Latin digits' : 'الأرقام الإنجليزية القياسية' },
            ].map((num) => {
              const isSelected = (settings.numberSystem || 'ar') === num.id;
              return (
                <button
                  key={num.id}
                  onClick={() => {
                    handleSettingChange('numberSystem', num.id as any, isEnglish ? 'Number Format' : 'تنسيق الأرقام');
                    closeModal();
                  }}
                  className={`w-full p-3.5 rounded-[20px] border text-start transition-all flex items-center justify-between cursor-pointer active:scale-98 ${
                    isSelected
                      ? 'border-amber-500 bg-amber-500/10 dark:bg-amber-500/20 text-amber-800 dark:text-white font-bold shadow-xs'
                      : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">{num.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{num.desc}</div>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-amber-500 bg-amber-500 text-white' : 'border-slate-300 dark:border-zinc-600'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </M3BottomSheet>

      {/* DIALOG 2: PIN CODE SETUP MODAL (MATERIAL 3 DIALOG) */}
      {isPinModalOpen && (
        <Portal>
          <div className="fixed inset-0 z-[450] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-[28px] bg-white dark:bg-[#1e2025] border border-slate-200 dark:border-white/[0.08] p-6 shadow-2xl space-y-4 text-center">
              <div className="w-12 h-12 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 mx-auto flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>

              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  {isEnglish ? 'Set 4-Digit PIN Code' : 'تعيين رمز القفل السري (4 أرقام)'}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {isEnglish ? 'Enter a 4-digit code to protect your privacy' : 'أدخل رمزاً مكوناً من 4 أرقام لحماية التطبيق'}
                </p>
              </div>

              <input
                type="password"
                maxLength={4}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="w-36 mx-auto text-center tracking-[1em] text-xl font-black py-2.5 rounded-[16px] bg-slate-100 dark:bg-[#15171b] border border-slate-200 dark:border-white/20 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
              />

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleSavePin}
                  className="flex-1 py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-sm cursor-pointer active:scale-98"
                >
                  {isEnglish ? 'Enable Lock' : 'تفعيل القفل'}
                </button>
                {settings.appLockEnabled && (
                  <button
                    type="button"
                    onClick={handleDisablePin}
                    className="px-4 py-2.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 font-bold text-xs hover:bg-rose-100"
                  >
                    {isEnglish ? 'Disable' : 'تعطيل'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsPinModalOpen(false)}
                  className="px-4 py-2.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 text-xs font-bold"
                >
                  {isEnglish ? 'Cancel' : 'إلغاء'}
                </button>
              </div>
            </div>
          </div>
        </Portal>
      )}

      {/* DIALOG 3: FACTORY RESET CONFIRMATION (MATERIAL 3 ALERT DIALOG) */}
      {showResetConfirm && (
        <Portal>
          <div className="fixed inset-0 z-[450] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-[28px] bg-white dark:bg-[#1e2025] border border-rose-500/30 p-6 shadow-2xl space-y-4 text-center">
              <div className="w-12 h-12 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 mx-auto flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>

              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  {isEnglish ? 'Factory Reset All Data' : 'تأكيد إعادة ضبط المصنع'}
                </h4>
                <p className="text-xs text-rose-600 dark:text-rose-300 mt-1 leading-relaxed">
                  {isEnglish
                    ? 'Are you sure you want to erase all settings, custom goals, and preferences? This action cannot be undone.'
                    : 'هل أنت متأكد من رغبتك في حذف كافة التفضيلات والأهداف واستعادة الوضع الأولي؟ لا يمكن التراجع عن هذا الإجراء.'}
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleFactoryReset}
                  className="flex-1 py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-sm cursor-pointer active:scale-98"
                >
                  {isEnglish ? 'Yes, Reset All' : 'نعم، إعادة الضبط'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-2.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200"
                >
                  {isEnglish ? 'Cancel' : 'إلغاء'}
                </button>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </>
  );
};

export default SettingsModals;
