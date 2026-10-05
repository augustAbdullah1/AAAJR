import React from 'react';
import { motion } from 'framer-motion';
import { 
  Sparkles, Sun, Moon, Smartphone, Type, Palette, 
  Sliders, Eye, Vibrate, Zap, Clock, Flame 
} from 'lucide-react';
import { M3Card } from '../../ui/m3/M3Card';
import { M3PreferenceItem } from '../../ui/m3/M3PreferenceItem';
import { M3Switch } from '../../ui/m3/M3Switch';
import { M3Slider } from '../../ui/m3/M3Slider';
import { M3SegmentedButton } from '../../ui/m3/M3SegmentedButton';
import { DayNightThemeToggle } from '../../ui/m3/DayNightThemeToggle';
import { 
  AVAILABLE_FONTS, 
  ACCENT_PALETTE, 
  SettingsModalType 
} from './settingsConstants';
import type { Settings } from '../../../types';

interface AppearanceSectionProps {
  settings: Settings;
  handleSettingChange: (key: keyof Settings, value: any, label?: string) => void;
  setActiveModal: (modal: SettingsModalType) => void;
  isEnglish: boolean;
}

export const AppearanceSection: React.FC<AppearanceSectionProps> = ({
  settings,
  handleSettingChange,
  setActiveModal,
  isEnglish
}) => {
  const currentFontScale = settings.customFontScaleNumber || (settings.fontScale === 'small' ? 88 : settings.fontScale === 'large' ? 118 : 100);
  const isOledActive = Boolean(settings.highContrastMode || settings.oledMode);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      {/* Live Typography Preview Card (Material 3 Surface) */}
      <div className="p-4 rounded-[22px] bg-[#edf2fa] dark:bg-[#23252b] border border-slate-200/50 dark:border-white/[0.04] text-center space-y-2.5 shadow-2xs">
        <div className="text-[11.5px] font-bold text-[#0b57d0] dark:text-[#a8c7fa] flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isEnglish ? 'Live Typography & Scale Preview' : 'معاينة حية للنصوص ونوع الخط'}</span>
        </div>
        <p
          className="font-bold text-[#1f1f1f] dark:text-[#e3e3e3] px-2 py-1 leading-relaxed transition-all duration-200"
          style={{
            fontSize: `${currentFontScale * 0.17}px`,
            fontFamily: settings.appFontFamily || 'Thmanyah'
          }}
        >
          {isEnglish
            ? '﴿ Unquestionably, by the remembrance of Allah hearts are assured ﴾'
            : '﴿ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ ﴾'
          }
        </p>
        <div className="flex items-center justify-center gap-2 text-[11.5px] text-[#747775] dark:text-[#8e918f]">
          <span className="font-medium">{isEnglish ? `Font: ${settings.appFontFamily || 'Thmanyah'}` : `الخط: ${AVAILABLE_FONTS.find(f => f.id === (settings.appFontFamily || 'Thmanyah'))?.name}`}</span>
          <span>•</span>
          <span className="font-mono font-bold text-[#0b57d0] dark:text-[#a8c7fa]">{currentFontScale}%</span>
        </div>
      </div>

      {/* Group 1: Theme & Identity */}
      <M3Card title={isEnglish ? 'Theme & Visual Styling' : 'السمة والمظهر العام'}>
        {/* Theme Style */}
        <M3PreferenceItem
          shape="arch"
          icon={<Palette className="w-5 h-5" />}
          title={isEnglish ? 'Theme Style' : 'السمة والمظهر العام'}
          subtitle={isEnglish ? 'Main Theme' : 'الثيم الرئيسي'}
          isChevron
          isEnglish={isEnglish}
          onClick={() => setActiveModal('theme_style')}
        />

        {/* Onboarding Setup Wizard */}
        <M3PreferenceItem
          shape="star6"
          icon={<Sparkles className="w-5 h-5 text-amber-500" />}
          title={isEnglish ? 'Setup & Onboarding Wizard' : 'معالج التهيئة والواجهة الافتتاحية'}
          subtitle={isEnglish ? 'Revisit the welcome customization wizard' : 'إعادة فتح واجهة الإعداد الترحيبية وتخصيص الملف والثيم والخطوط'}
          isChevron
          isEnglish={isEnglish}
          onClick={() => {
            window.dispatchEvent(new CustomEvent('open-onboarding'));
          }}
        />

        {/* Lighting Mode */}
        <M3PreferenceItem
          shape="clover"
          icon={
            settings.appearanceMode === 'light' ? (
              <Sun className="w-5 h-5 text-amber-500" />
            ) : settings.appearanceMode === 'auto' ? (
              <Smartphone className="w-5 h-5 text-sky-400" />
            ) : (
              <Moon className="w-5 h-5 text-indigo-400" />
            )
          }
          title={isEnglish ? 'Lighting Mode' : 'السمة والوضع اللوني'}
          subtitle={
            settings.appearanceMode === 'light'
              ? (isEnglish ? 'Crisp Light Mode' : 'الوضع النهاري الفاتح')
              : settings.appearanceMode === 'auto'
              ? (isEnglish ? 'System Auto Mode' : 'تلقائي حسب نظام الهاتف')
              : (isEnglish ? 'Deep Dark Mode' : 'الوضع الليلي الداكن')
          }
          trailing={
            <DayNightThemeToggle
              isLightMode={
                settings.appearanceMode === 'light' || 
                (settings.appearanceMode === 'auto' && typeof window !== 'undefined' && !window.matchMedia('(prefers-color-scheme: dark)').matches)
              }
              onToggleMode={(isLight) => {
                handleSettingChange('appearanceMode', isLight ? 'light' : 'dark', isEnglish ? 'Lighting Mode' : 'الوضع اللوني');
              }}
            />
          }
          isEnglish={isEnglish}
          onClick={() => setActiveModal('lighting')}
        />

        {/* Pure Black AMOLED / OLED High Contrast */}
        <M3PreferenceItem
          shape="scallop8"
          icon={<Eye className="w-5 h-5" />}
          title={isEnglish ? 'Pure Black OLED (AMOLED)' : 'وضع السواد الفائق المطفي (OLED)'}
          subtitle={isEnglish ? 'True 100% matte black (#000000) for OLED displays with zero backlight bleed' : 'سواد مطفي حقيقي 100% (#000000) لشاشات OLED وتوفير فائق لطاقة البطارية'}
          trailing={
            <M3Switch
              checked={isOledActive}
              onChange={(v) => {
                handleSettingChange('highContrastMode', v, isEnglish ? 'OLED Pure Black' : 'وضع السواد النقي OLED');
                handleSettingChange('oledMode', v, isEnglish ? 'OLED Mode' : 'نمط OLED');
                if (v) {
                  handleSettingChange('appearanceMode', 'dark');
                }
              }}
            />
          }
        />

        {/* Font Family */}
        <M3PreferenceItem
          shape="pebble"
          icon={<Type className="w-5 h-5" />}
          title={isEnglish ? 'Arabic Typography Font' : 'نوع خط التطبيق'}
          subtitle={AVAILABLE_FONTS.find(f => f.id === (settings.appFontFamily || 'Thmanyah'))?.name || 'خط ثمانية (الافتراضي)'}
          valueChip={AVAILABLE_FONTS.find(f => f.id === (settings.appFontFamily || 'Thmanyah'))?.name}
          isChevron
          isEnglish={isEnglish}
          onClick={() => setActiveModal('font')}
        />

        {/* Accent Color */}
        <M3PreferenceItem
          shape="sparkle"
          icon={<Sparkles className="w-5 h-5" />}
          title={isEnglish ? 'Primary Accent Color' : 'اللون التمييزي الأساسي'}
          subtitle={ACCENT_PALETTE.find(c => c.id === (settings.primaryColor || '#3b82f6'))?.[isEnglish ? 'nameEn' : 'nameAr'] || 'أزرق سماوي'}
          trailing={
            <div 
              className="w-5 h-5 rounded-full shadow-xs border border-white/20 shrink-0"
              style={{ backgroundColor: settings.primaryColor || '#3b82f6' }}
            />
          }
          isChevron
          isEnglish={isEnglish}
          onClick={() => setActiveModal('accent_color')}
        />
      </M3Card>

      {/* Group 2: Prayer Hero Widget Customization (التدرج اللوني ونبض الأذان) */}
      <M3Card title={isEnglish ? 'Next Prayer Widget Settings' : 'تخصيص ودجت الصلاة القادمة'}>
        {/* Widget Color Gradient */}
        <M3PreferenceItem
          shape="arch"
          icon={<Palette className="w-5 h-5" />}
          title={isEnglish ? 'Widget Color Gradient' : 'تفعيل التدرج اللوني (Gradient)'}
          subtitle={isEnglish ? 'Dynamic atmospheric celestial sky gradient matching current prayer theme' : 'تدرج لوني سماوي تفاعلي للودجت يتماشى مع أوقات الصلوات وثيمات التطبيق'}
          trailing={
            <M3Switch
              checked={settings.prayerWidgetGradient !== false}
              onChange={(v) => handleSettingChange('prayerWidgetGradient', v, isEnglish ? 'Prayer Widget Gradient' : 'تدرج ودجت الصلاة')}
            />
          }
        />

        {/* Adhan Proximity Pulse */}
        <M3PreferenceItem
          shape="clover"
          icon={<Clock className="w-5 h-5" />}
          title={isEnglish ? 'Adhan Proximity Gentle Pulse' : 'نبض اقتراب موعد الأذان'}
          subtitle={isEnglish ? 'Gentle breathing pulse glow on the widget when Adhan is under 20 minutes away' : 'تأثير نبض وتوهج بصري هادئ لودجت الصلاة عند بقاء أقل من 20 دقيقة على الأذان'}
          trailing={
            <M3Switch
              checked={settings.prayerProximityPulse !== false}
              onChange={(v) => handleSettingChange('prayerProximityPulse', v, isEnglish ? 'Adhan Proximity Pulse' : 'نبض اقتراب الأذان')}
            />
          }
        />
      </M3Card>

      {/* Group 3: Typography Scale & Presets */}
      <M3Card title={isEnglish ? 'Font Size & Scale' : 'حجم الخطوط والنصوص'}>
        <div className="p-4 space-y-4">
          <M3Slider
            value={currentFontScale}
            min={80}
            max={135}
            step={2}
            onChange={(val) => {
              const scaleCategory = val <= 90 ? 'small' : val >= 115 ? 'large' : 'normal';
              handleSettingChange('customFontScaleNumber', val);
              handleSettingChange('fontScale', scaleCategory);
            }}
            label={isEnglish ? 'Dynamic Text Scaling' : 'التحكم بحجم النص'}
            valueDisplay={`${currentFontScale}%`}
            color={settings.primaryColor || '#2563eb'}
          />

          <M3SegmentedButton
            value={
              currentFontScale <= 90 ? 'small' :
              currentFontScale >= 125 ? 'xlarge' :
              currentFontScale >= 110 ? 'large' : 'normal'
            }
            onChange={(val) => {
              const scales: Record<string, number> = { small: 88, normal: 100, large: 118, xlarge: 130 };
              const scaleVal = scales[val] || 100;
              handleSettingChange('customFontScaleNumber', scaleVal);
              handleSettingChange('fontScale', val === 'small' ? 'small' : val === 'large' || val === 'xlarge' ? 'large' : 'normal');
            }}
            options={[
              { value: 'small', label: isEnglish ? 'Small' : 'صغير' },
              { value: 'normal', label: isEnglish ? 'Standard' : 'قياسي' },
              { value: 'large', label: isEnglish ? 'Large' : 'كبير' },
              { value: 'xlarge', label: isEnglish ? 'X-Large' : 'عريض' }
            ]}
          />
        </div>
      </M3Card>

      {/* Group 4: Accessibility & Visual Comfort */}
      <M3Card title={isEnglish ? 'Visual Comfort & Motion' : 'الراحة البصرية والحركة'}>
        {/* Animations */}
        <M3PreferenceItem
          shape="pebble"
          icon={<Zap className="w-5 h-5" />}
          title={isEnglish ? 'Interface Animations' : 'المؤثرات الحركية والتنقلات'}
          subtitle={isEnglish ? 'Smooth fluid transitions throughout the app' : 'تفعيل الانتقالات السلسة والرسوم التفاعلية'}
          trailing={
            <M3Switch
              checked={settings.animationsEnabled !== false}
              onChange={(v) => handleSettingChange('animationsEnabled', v, isEnglish ? 'Animations' : 'المؤثرات')}
            />
          }
        />

        {/* Vibration */}
        <M3PreferenceItem
          shape="flower5"
          icon={<Vibrate className="w-5 h-5" />}
          title={isEnglish ? 'Haptic Vibration Feedback' : 'الاهتزاز اللمسي التفاعلي'}
          subtitle={isEnglish ? 'Tactile vibration upon tapping buttons and dhikr' : 'نبضات اهتزاز لطيفة عند التسبيح والضغط'}
          trailing={
            <M3Switch
              checked={settings.vibration !== false}
              onChange={(v) => handleSettingChange('vibration', v, isEnglish ? 'Vibration' : 'الاهتزاز')}
            />
          }
        />
      </M3Card>
    </motion.div>
  );
};

export default AppearanceSection;
