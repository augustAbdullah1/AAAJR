import React from 'react';
import { motion } from 'framer-motion';
import { Bell, Volume2, VolumeX, Moon } from 'lucide-react';
import { M3Card } from '../../ui/m3/M3Card';
import { M3PreferenceItem } from '../../ui/m3/M3PreferenceItem';
import { M3Switch } from '../../ui/m3/M3Switch';
import { ATHAN_VOICES, SettingsModalType } from './settingsConstants';
import type { Settings } from '../../../types';

interface NotificationsSectionProps {
  settings: Settings;
  handleSettingChange: (key: keyof Settings, value: any, label?: string) => void;
  setActiveModal: (modal: SettingsModalType) => void;
  isEnglish: boolean;
}

export const NotificationsSection: React.FC<NotificationsSectionProps> = ({
  settings,
  handleSettingChange,
  setActiveModal,
  isEnglish
}) => {
  const currentVoice = ATHAN_VOICES.find(v => v.id === (settings.athanVoice || 'makkah'));

  const prayers = [
    { key: 'notifyFajr', label: isEnglish ? 'Fajr Prayer' : 'صلاة الفجر' },
    { key: 'notifyDhuhr', label: isEnglish ? 'Dhuhr Prayer' : 'صلاة الظهر' },
    { key: 'notifyAsr', label: isEnglish ? 'Asr Prayer' : 'صلاة العصر' },
    { key: 'notifyMaghrib', label: isEnglish ? 'Maghrib Prayer' : 'صلاة المغرب' },
    { key: 'notifyIsha', label: isEnglish ? 'Isha Prayer' : 'صلاة العشاء' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      {/* Group 1: Master Notification Settings */}
      <M3Card title={isEnglish ? 'General Alerts' : 'التنبيهات العامة'}>
        {/* Master Notifications Switch */}
        <M3PreferenceItem
          icon={<Bell className="w-5 h-5" />}
          iconBgColor="bg-purple-500/10 dark:bg-purple-400/15"
          iconColor="text-purple-600 dark:text-purple-400"
          title={isEnglish ? 'Prayer & Adhkar Notifications' : 'تفعيل إشعارات الصلاة والأذكار'}
          subtitle={isEnglish ? 'Receive timely notifications for prayers and sunnahs' : 'إرسال تنبيهات في مواعيد الصلاة والأذكار اليومية'}
          trailing={
            <M3Switch
              checked={settings.notificationsEnabled}
              onChange={(v) => handleSettingChange('notificationsEnabled', v, isEnglish ? 'Notifications' : 'الإشعارات')}
              color={settings.primaryColor}
            />
          }
        />

        {/* Athan Sound Selector */}
        <M3PreferenceItem
          icon={<Volume2 className="w-5 h-5" />}
          iconBgColor="bg-blue-500/10 dark:bg-blue-400/15"
          iconColor="text-blue-600 dark:text-blue-400"
          title={isEnglish ? 'Athan Audio Voice' : 'صوت الأذان والتنبيه'}
          subtitle={currentVoice ? (isEnglish ? currentVoice.labelEn : currentVoice.label) : 'أذان المسجد الحرام (مكة المكرمة)'}
          trailing={
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 dark:bg-blue-400/15 px-2.5 py-1 rounded-full">
              {isEnglish ? 'Preview' : 'استماع'}
            </span>
          }
          isChevron
          isEnglish={isEnglish}
          onClick={() => setActiveModal('athan')}
        />

        {/* Auto Silent Mode (DND) during prayer */}
        <M3PreferenceItem
          icon={<VolumeX className="w-5 h-5" />}
          iconBgColor="bg-amber-500/10 dark:bg-amber-400/15"
          iconColor="text-amber-600 dark:text-amber-400"
          title={isEnglish ? 'Auto Silent During Prayer (DND)' : 'الوضع الصامت التلقائي أثناء الصلاة'}
          subtitle={isEnglish ? 'Silences notifications during prayer times' : 'كتم صوت الإشعارات والمكالمات تلقائياً وقت الفريضة'}
          trailing={
            <M3Switch
              checked={settings.autoDndPrayer || false}
              onChange={(v) => handleSettingChange('autoDndPrayer', v, isEnglish ? 'Silent Prayer Mode' : 'الوضع الصامت')}
              color={settings.primaryColor}
            />
          }
        />
      </M3Card>

      {/* Group 2: Five Daily Prayers */}
      <M3Card title={isEnglish ? 'Five Daily Prayer Alerts' : 'تنبيهات الصلوات الخمس'}>
        <div className="p-3 space-y-1">
          {prayers.map((prayer) => {
            const isEnabled = settings[prayer.key as keyof Settings] !== false;
            return (
              <div
                key={prayer.key}
                className="flex items-center justify-between p-3 rounded-[16px] bg-slate-50/70 dark:bg-white/[0.03] hover:bg-slate-100/70 dark:hover:bg-white/[0.06] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-2 h-2 rounded-full bg-purple-500/80" />
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    {prayer.label}
                  </span>
                </div>
                <M3Switch
                  checked={isEnabled}
                  onChange={(v) => handleSettingChange(prayer.key as keyof Settings, v, prayer.label)}
                  color={settings.primaryColor}
                />
              </div>
            );
          })}
        </div>
      </M3Card>
    </motion.div>
  );
};

export default NotificationsSection;
