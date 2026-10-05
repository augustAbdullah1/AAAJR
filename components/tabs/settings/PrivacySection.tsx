import React from 'react';
import { motion } from 'framer-motion';
import { Lock, EyeOff, Shield } from 'lucide-react';
import { M3Card } from '../../ui/m3/M3Card';
import { M3PreferenceItem } from '../../ui/m3/M3PreferenceItem';
import { M3Switch } from '../../ui/m3/M3Switch';
import type { Settings } from '../../../types';

interface PrivacySectionProps {
  settings: Settings;
  handleSettingChange: (key: keyof Settings, value: any, label?: string) => void;
  setIsPinModalOpen: (open: boolean) => void;
  isEnglish: boolean;
}

export const PrivacySection: React.FC<PrivacySectionProps> = ({
  settings,
  handleSettingChange,
  setIsPinModalOpen,
  isEnglish
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      <M3Card title={isEnglish ? 'App Protection & Security' : 'حماية التطبيق والخصوصية'}>
        {/* PIN Code Lock */}
        <M3PreferenceItem
          icon={<Lock className="w-5 h-5" />}
          iconBgColor="bg-rose-500/10 dark:bg-rose-400/15"
          iconColor="text-rose-600 dark:text-rose-400"
          title={isEnglish ? 'Lock App with PIN' : 'قفل التطبيق برمز PIN'}
          subtitle={isEnglish ? 'Require 4-digit code to access application' : 'حماية خصوصيتك ومنع فتح التطبيق إلا برمز سري'}
          trailing={
            <button
              type="button"
              onClick={() => setIsPinModalOpen(true)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                settings.appLockEnabled
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/15'
              }`}
            >
              {settings.appLockEnabled ? (isEnglish ? 'Configured' : 'مُفعّل') : (isEnglish ? 'Set PIN' : 'تعيين رمز')}
            </button>
          }
        />

        {/* Spiritual Stealth Mode */}
        <M3PreferenceItem
          icon={<EyeOff className="w-5 h-5" />}
          iconBgColor="bg-purple-500/10 dark:bg-purple-400/15"
          iconColor="text-purple-600 dark:text-purple-400"
          title={isEnglish ? 'Spiritual Stealth Mode' : 'وضع التخفي الإيماني'}
          subtitle={isEnglish ? 'Hide tasbih counter numbers in public places' : 'إخفاء أرقام التسبيح عن المتطفلين في الأماكن العامة'}
          trailing={
            <M3Switch
              checked={settings.stealthMode || false}
              onChange={(v) => handleSettingChange('stealthMode', v, isEnglish ? 'Stealth Mode' : 'وضع التخفي')}
              color={settings.primaryColor}
            />
          }
        />

        {/* App Switcher Privacy Shield */}
        <M3PreferenceItem
          icon={<Shield className="w-5 h-5" />}
          iconBgColor="bg-blue-500/10 dark:bg-blue-400/15"
          iconColor="text-blue-600 dark:text-blue-400"
          title={isEnglish ? 'App Switcher Privacy Shield' : 'درع الخصوصية عند تعدد المهام'}
          subtitle={isEnglish ? 'Blurs app preview in recent applications view' : 'طمس شاشة التطبيق عند فتح قائمة التطبيقات الأخيرة'}
          trailing={
            <M3Switch
              checked={settings.privacyShield || false}
              onChange={(v) => handleSettingChange('privacyShield', v, isEnglish ? 'Privacy Shield' : 'درع الخصوصية')}
              color={settings.primaryColor}
            />
          }
        />
      </M3Card>
    </motion.div>
  );
};

export default PrivacySection;
