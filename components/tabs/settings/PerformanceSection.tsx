import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Battery, Smartphone, Download, Upload, Trash2, Zap } from 'lucide-react';
import { M3Card } from '../../ui/m3/M3Card';
import { M3PreferenceItem } from '../../ui/m3/M3PreferenceItem';
import { M3Switch } from '../../ui/m3/M3Switch';
import type { Settings } from '../../../types';

interface PerformanceSectionProps {
  settings: Settings;
  handleSettingChange: (key: keyof Settings, value: any, label?: string) => void;
  isOptimizing: boolean;
  optimizerProgress: number;
  runOptimizer: () => void;
  handleExportBackup: () => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  setShowResetConfirm: (open: boolean) => void;
  isEnglish: boolean;
}

export const PerformanceSection: React.FC<PerformanceSectionProps> = ({
  settings,
  handleSettingChange,
  isOptimizing,
  optimizerProgress,
  runOptimizer,
  handleExportBackup,
  fileInputRef,
  setShowResetConfirm,
  isEnglish
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      {/* Group 1: Device Performance & Power */}
      <M3Card title={isEnglish ? 'Optimization & Hardware' : 'تسريع الأداء والعتاد'}>
        {/* Memory Optimizer */}
        <div className="p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-[12px] bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff] flex items-center justify-center shrink-0">
                <Cpu className="w-4.5 h-4.5" />
              </div>
              <div>
                <div className="text-[13.5px] font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {isEnglish ? 'Memory & Cache Optimizer' : 'تسريع الأداء وتنظيف الذاكرة'}
                </div>
                <div className="text-[11.5px] text-[#747775] dark:text-[#8e918f] font-normal">
                  {isEnglish ? 'Clears temporary cache for smooth 60fps' : 'تحرير الذاكرة المؤقتة لزيادة سلاسة وسرعة التطبيق'}
                </div>
              </div>
            </div>
          </div>

          {isOptimizing ? (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-[11.5px] text-[#0b57d0] dark:text-[#a8c7fa] font-bold">
                <span>{isEnglish ? 'Optimizing memory buffers...' : 'جاري تحسين وسائط الذاكرة...'}</span>
                <span className="font-mono">{optimizerProgress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div 
                  className="h-full bg-[#0b57d0] dark:bg-[#a8c7fa] transition-all duration-200 rounded-full" 
                  style={{ width: `${optimizerProgress}%` }} 
                />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={runOptimizer}
              className="w-full py-2.5 rounded-full bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#8ab4f8] text-white dark:text-[#041e49] font-bold text-[12px] shadow-2xs transition-all active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4" />
              <span>{isEnglish ? 'Optimize & Boost Performance Now' : 'تسريع وتنظيف الذاكرة الآن'}</span>
            </button>
          )}
        </div>

        {/* Battery Saver */}
        <M3PreferenceItem
          icon={<Battery className="w-4.5 h-4.5" />}
          iconBgColor="bg-emerald-500/15 dark:bg-emerald-400/20"
          iconColor="text-emerald-700 dark:text-emerald-300"
          title={isEnglish ? 'Battery Saver Mode' : 'وضع توفير طاقة البطارية'}
          subtitle={isEnglish ? 'Reduces background animations and GPU load' : 'تقليل المؤثرات الحركية للحفاظ على شحن الهاتف'}
          trailing={
            <M3Switch
              checked={settings.batterySaverMode || false}
              onChange={(v) => handleSettingChange('batterySaverMode', v, isEnglish ? 'Battery Saver' : 'توفير البطارية')}
              color={settings.primaryColor}
            />
          }
        />

        {/* Keep Screen Awake */}
        <M3PreferenceItem
          icon={<Smartphone className="w-4.5 h-4.5" />}
          iconBgColor="bg-amber-500/15 dark:bg-amber-400/20"
          iconColor="text-amber-700 dark:text-amber-300"
          title={isEnglish ? 'Keep Screen Awake' : 'إبقاء الشاشة مضاءة'}
          subtitle={isEnglish ? 'Prevents screen sleep during Quran reading & Dhikr' : 'منع قفل الشاشة التلقائي أثناء قراءة القرآن والتسبيح'}
          trailing={
            <M3Switch
              checked={settings.keepScreenAwake || false}
              onChange={(v) => handleSettingChange('keepScreenAwake', v, isEnglish ? 'Keep Awake' : 'إبقاء الشاشة مضاءة')}
              color={settings.primaryColor}
            />
          }
        />
      </M3Card>

      {/* Group 2: Data Backup & Reset */}
      <M3Card title={isEnglish ? 'Data Backup & Storage' : 'النسخ الاحتياطي والبيانات'}>
        <div className="p-4 space-y-3">
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {isEnglish ? 'Data Backup & Restoration' : 'النسخ الاحتياطي واسترجاع البيانات'}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {isEnglish ? 'Export your goals, adhkar, and settings in JSON' : 'تصدير أو استيراد كافة أهدافك وأذكارك وتفضيلاتك'}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={handleExportBackup}
              className="p-3 rounded-[20px] bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 text-slate-800 dark:text-white font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-2xs"
            >
              <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{isEnglish ? 'Export (JSON)' : 'تصدير نسخة'}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-3 rounded-[20px] bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 text-slate-800 dark:text-white font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-2xs"
            >
              <Upload className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>{isEnglish ? 'Import (JSON)' : 'استيراد نسخة'}</span>
            </button>
          </div>
        </div>

        {/* Factory Reset in Red Material Warning Card */}
        <div className="p-4 border-t border-rose-500/20 bg-rose-500/5 flex items-center justify-between">
          <div>
            <div className="text-sm font-bold text-rose-700 dark:text-rose-300">
              {isEnglish ? 'Factory Reset All Data' : 'إعادة ضبط المصنع بالكامل'}
            </div>
            <div className="text-xs text-rose-600/80 dark:text-rose-300/70">
              {isEnglish ? 'Erase all preferences & restore initial defaults' : 'مسح جميع التفضيلات والعودة للوضع الافتراضي'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="w-10 h-10 rounded-full bg-rose-500/20 hover:bg-rose-500/30 text-rose-700 dark:text-rose-200 flex items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </M3Card>
    </motion.div>
  );
};

export default PerformanceSection;
