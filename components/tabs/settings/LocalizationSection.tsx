import React from 'react';
import { motion } from 'framer-motion';
import { Globe, Hash, Languages } from 'lucide-react';
import { M3Card } from '../../ui/m3/M3Card';
import { M3PreferenceItem } from '../../ui/m3/M3PreferenceItem';
import { M3SegmentedButton } from '../../ui/m3/M3SegmentedButton';
import { SettingsModalType } from './settingsConstants';
import type { Settings } from '../../../types';

interface LocalizationSectionProps {
  settings: Settings;
  handleSettingChange: (key: keyof Settings, value: any, label?: string) => void;
  setActiveModal: (modal: SettingsModalType) => void;
  isEnglish: boolean;
}

export const LocalizationSection: React.FC<LocalizationSectionProps> = ({
  settings,
  handleSettingChange,
  setActiveModal,
  isEnglish
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      <M3Card title={isEnglish ? 'Language & Regional Formats' : 'اللغة والأرقام الإقليمية'}>
        {/* App Language */}
        <M3PreferenceItem
          icon={<Languages className="w-5 h-5" />}
          iconBgColor="bg-blue-500/10 dark:bg-blue-400/15"
          iconColor="text-blue-600 dark:text-blue-400"
          title={isEnglish ? 'Application Language' : 'لغة واجهة التطبيق'}
          subtitle={settings.language === 'en' ? 'English (LTR)' : 'العربية (RTL)'}
          trailing={
            <span className="text-xl">
              {settings.language === 'en' ? '🇬🇧' : '🇸🇦'}
            </span>
          }
          isChevron
          isEnglish={isEnglish}
          onClick={() => setActiveModal('language')}
        />

        {/* Quick Segmented Switch for Language */}
        <div className="p-3.5 bg-slate-50/50 dark:bg-black/10">
          <M3SegmentedButton
            value={settings.language || 'ar'}
            onChange={(val) => handleSettingChange('language', val, val === 'en' ? 'English' : 'العربية')}
            options={[
              { value: 'ar', label: 'العربية (RTL)' },
              { value: 'en', label: 'English (LTR)' }
            ]}
          />
        </div>

        {/* Number System */}
        <M3PreferenceItem
          icon={<Hash className="w-5 h-5" />}
          iconBgColor="bg-amber-500/10 dark:bg-amber-400/15"
          iconColor="text-amber-600 dark:text-amber-400"
          title={isEnglish ? 'Number Display System' : 'تنسيق لغة الأرقام'}
          subtitle={
            settings.numberSystem === 'en'
              ? (isEnglish ? 'Western Latin (1, 2, 3)' : 'أرقام غربية (1, 2, 3)')
              : (isEnglish ? 'Eastern Arabic (١، ٢، ٣)' : 'أرقام مشرقية (١، ٢، ٣)')
          }
          isChevron
          isEnglish={isEnglish}
          onClick={() => setActiveModal('number_system')}
        />

        {/* Quick Segmented Switch for Numbers */}
        <div className="p-3.5 bg-slate-50/50 dark:bg-black/10">
          <M3SegmentedButton
            value={settings.numberSystem || 'ar'}
            onChange={(val) => handleSettingChange('numberSystem', val as any, isEnglish ? 'Number Format' : 'تنسيق الأرقام')}
            options={[
              { value: 'ar', label: 'أرقام مشرقية (١، ٢، ٣)' },
              { value: 'en', label: 'Western (1, 2, 3)' }
            ]}
          />
        </div>
      </M3Card>
    </motion.div>
  );
};

export default LocalizationSection;
