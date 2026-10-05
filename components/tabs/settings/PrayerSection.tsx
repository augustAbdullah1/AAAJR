import React from 'react';
import { motion } from 'framer-motion';
import { Compass, SlidersHorizontal, Building2, MapPin } from 'lucide-react';
import { M3Card } from '../../ui/m3/M3Card';
import { M3PreferenceItem } from '../../ui/m3/M3PreferenceItem';
import { M3Switch } from '../../ui/m3/M3Switch';
import { M3Slider } from '../../ui/m3/M3Slider';
import { PRAYER_CALC_METHODS, SettingsModalType } from './settingsConstants';
import { toArabicNumerals } from '../../../translations';
import type { Settings } from '../../../types';

interface PrayerSectionProps {
  settings: Settings;
  handleSettingChange: (key: keyof Settings, value: any, label?: string) => void;
  setActiveModal: (modal: SettingsModalType) => void;
  isEnglish: boolean;
}

export const PrayerSection: React.FC<PrayerSectionProps> = ({
  settings,
  handleSettingChange,
  setActiveModal,
  isEnglish
}) => {
  const currentMethod = PRAYER_CALC_METHODS.find(m => m.id === settings.prayerMethod);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      {/* Group 1: Astronomical Calculations */}
      <M3Card title={isEnglish ? 'Astronomical Calculations' : 'الحسابات الفلكية والمواقيت'}>
        {/* Calculation Method */}
        <M3PreferenceItem
          icon={<Compass className="w-5 h-5" />}
          iconBgColor="bg-emerald-500/10 dark:bg-emerald-400/15"
          iconColor="text-emerald-600 dark:text-emerald-400"
          title={isEnglish ? 'Prayer Calculation Method' : 'طريقة حساب مواقيت الصلاة'}
          subtitle={currentMethod ? (isEnglish ? currentMethod.labelEn : currentMethod.label) : 'أم القرى - مكة المكرمة'}
          isChevron
          isEnglish={isEnglish}
          onClick={() => setActiveModal('prayer_method')}
        />

        {/* Asr Juristic School */}
        <M3PreferenceItem
          icon={<SlidersHorizontal className="w-5 h-5" />}
          iconBgColor="bg-teal-500/10 dark:bg-teal-400/15"
          iconColor="text-teal-600 dark:text-teal-400"
          title={isEnglish ? 'Asr Juristic School' : 'مذهب حساب صلاة العصر'}
          subtitle={
            settings.asrJurisdiction === 'hanafi'
              ? (isEnglish ? 'Hanafi School (2x shadow)' : 'المذهب الحنفي (ظل الشيء مثليه)')
              : (isEnglish ? 'Standard (Shafi/Maliki/Hanbali)' : 'جمهور الفقهاء (الشافعي والمالكي والحنبلي)')
          }
          isChevron
          isEnglish={isEnglish}
          onClick={() => setActiveModal('asr_school')}
        />

        {/* Auto Location GPS */}
        <M3PreferenceItem
          icon={<MapPin className="w-5 h-5" />}
          iconBgColor="bg-blue-500/10 dark:bg-blue-400/15"
          iconColor="text-blue-600 dark:text-blue-400"
          title={isEnglish ? 'Auto-Detect Location (GPS)' : 'تحديد الموقع التلقائي (GPS)'}
          subtitle={isEnglish ? 'Use device sensor for precise astronomical times' : 'استخدام مستشعر الموقع الجغرافي لحساب المواقيت بدقة'}
          trailing={
            <M3Switch
              checked={settings.autoDetectLocation !== false}
              onChange={(v) => handleSettingChange('autoDetectLocation', v, isEnglish ? 'Auto Location' : 'الموقع التلقائي')}
              color={settings.primaryColor}
            />
          }
        />
      </M3Card>

      {/* Group 2: High-Rise Elevation Adjuster */}
      <M3Card title={isEnglish ? 'Elevation & Skyscrapers' : 'الأبراج والارتفاع الشاهق'}>
        <M3PreferenceItem
          icon={<Building2 className="w-5 h-5" />}
          iconBgColor="bg-amber-500/10 dark:bg-amber-400/15"
          iconColor="text-amber-600 dark:text-amber-400"
          title={isEnglish ? 'High-Rise Elevation Mode' : 'نمط الأبراج الشاهقة والارتفاع'}
          subtitle={isEnglish ? 'Compensates for delayed visual sunset in towers' : 'تعديل فلكي لمواقيت الغروب والشروق في الطوابق العليا'}
          trailing={
            <M3Switch
              checked={settings.highAltitudeAdjustment || false}
              onChange={(v) => handleSettingChange('highAltitudeAdjustment', v, isEnglish ? 'High-Rise Mode' : 'نمط الأبراج')}
              color={settings.primaryColor}
            />
          }
        />

        {settings.highAltitudeAdjustment && (
          <div className="p-4 space-y-3 bg-amber-500/5 border-t border-slate-100 dark:border-white/[0.06]">
            <M3Slider
              value={settings.highAltitudeFloors || 20}
              min={1}
              max={160}
              step={5}
              onChange={(val) => handleSettingChange('highAltitudeFloors', val)}
              label={isEnglish ? 'Current Floor Level:' : 'رقم الطابق الحالي:'}
              valueDisplay={`${toArabicNumerals(settings.highAltitudeFloors || 20)} ${isEnglish ? 'Floor' : 'طابق'}`}
              color="#d97706"
            />
            <p className="text-[11px] text-amber-700 dark:text-amber-300 leading-relaxed bg-amber-500/10 p-3 rounded-[16px]">
              💡 {isEnglish 
                ? 'Note: Fasting and Maghrib prayer are delayed by 1 to 3 minutes for high floors to guarantee the complete setting of the solar disk.' 
                : 'فائدة شرعية: يتأخر غروب الشمس لساكني الأبراج المرتفعة، لذا يضاف تأخير دقيق لميقات المغرب والإفطار.'}
            </p>
          </div>
        )}
      </M3Card>
    </motion.div>
  );
};

export default PrayerSection;
