import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, MapPin, Bell, Compass, Smartphone, Volume2, 
  Database, CheckCircle2, AlertCircle, RefreshCw, X, Sparkles, 
  ExternalLink, ChevronLeft, Lock, Info, Check, Zap, Play
} from 'lucide-react';
import { 
  checkAllAppPermissions, 
  requestAppGeolocation, 
  requestAppNotifications, 
  requestOrientationPermission,
  PermissionStatusDetail,
  CoordinatesResult
} from '../../services/permissionsService';
import { useBackButton } from '../../hooks/useBackButton';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { triggerHapticFeedback } from '../../utils/haptics';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onLocationUpdated?: (coords: CoordinatesResult) => void;
}

export const PermissionsManagerModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onLocationUpdated
}) => {
  useBodyScrollLock(isOpen);
  const [permissions, setPermissions] = useState<PermissionStatusDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTest, setActiveTest] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ [key: string]: string }>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Hardware back button support
  useBackButton('permissions-modal', isOpen, () => {
    onClose();
  }, 20);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const loadPermissions = async () => {
    setIsLoading(true);
    try {
      const perms = await checkAllAppPermissions();
      setPermissions(perms);
    } catch (e) {
      console.error('Error checking permissions:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadPermissions();
    }
  }, [isOpen]);

  // Actions
  const handleRequestLocation = async () => {
    setActiveTest('geolocation');
    triggerHapticFeedback('selection');
    try {
      const res = await requestAppGeolocation();
      if (res.success && res.data) {
        setTestResult(prev => ({
          ...prev,
          geolocation: `تم تحديد الموقع بنجاح: ${res.data?.cityName || ''} (${res.data?.latitude.toFixed(4)}, ${res.data?.longitude.toFixed(4)})`
        }));
        showToast('تم الحصول على إحداثيات موقعك الجغرافي بدقة 📍');
        if (onLocationUpdated && res.data) {
          onLocationUpdated(res.data);
        }
      } else {
        setTestResult(prev => ({
          ...prev,
          geolocation: res.error || 'تعذر الحصول على إذن الموقع'
        }));
        showToast(res.error || 'تعذر الحصول على إذن الموقع');
      }
    } catch (err: any) {
      setTestResult(prev => ({
        ...prev,
        geolocation: 'حدث خطأ أثناء فحص الموقع'
      }));
    } finally {
      setActiveTest(null);
      await loadPermissions();
    }
  };

  const handleRequestNotifications = async () => {
    setActiveTest('notifications');
    triggerHapticFeedback('selection');
    try {
      const res = await requestAppNotifications();
      if (res.success) {
        setTestResult(prev => ({
          ...prev,
          notifications: 'تم تفعيل إذن الإشعارات بنجاح'
        }));
        showToast('تم تفعيل إذن الإشعارات بنجاح 🔔');

        // Send a native test notification if supported
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification('تطبيق أجر - تنبيه تجريبي 🕌', {
              body: 'نظام الإشعارات والأذان يعمل على هاتفك بنجاح تام!',
              icon: '/icon-192.png'
            });
          } catch {
            // Service worker fallback
          }
        }
      } else {
        setTestResult(prev => ({
          ...prev,
          notifications: 'لم يتم منح الإذن. يرجى تفعيله من إعدادات الهاتف.'
        }));
        showToast('يرجى السماح بالإشعارات من إعدادات الهاتف');
      }
    } catch (err) {
      setTestResult(prev => ({
        ...prev,
        notifications: 'حدث خطأ أثناء طلب الإشعارات'
      }));
    } finally {
      setActiveTest(null);
      await loadPermissions();
    }
  };

  const handleTestVibration = () => {
    triggerHapticFeedback('success');
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([100, 50, 150, 50, 200]);
      setTestResult(prev => ({ ...prev, vibration: 'تم اختبار الاهتزاز بنبضات ثلاثية بنجاح 📳' }));
      showToast('تم اختبار الاهتزاز اللمسي بنجاح 📳');
    } else {
      setTestResult(prev => ({ ...prev, vibration: 'الاهتزاز اللمسي غير مدعوم في هذا المتصفح' }));
    }
  };

  const handleTestAudio = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(528, ctx.currentTime); // 528Hz calming tone
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.8);

        setTestResult(prev => ({ ...prev, audio: 'تم تشغيل نغمة اختبار الصوت بنجاح 🔊' }));
        showToast('تم تشغيل نغمة اختبار الصوت بنجاح 🔊');
      }
    } catch {
      setTestResult(prev => ({ ...prev, audio: 'تعذر اختبار الصوت' }));
    }
  };

  const handleTestOrientation = async () => {
    setActiveTest('orientation');
    try {
      const res = await requestOrientationPermission();
      if (res.success) {
        setTestResult(prev => ({ ...prev, orientation: 'حساسات البوصلة والاتجاه جاهزة للعمل 🧭' }));
        showToast('حساسات البوصلة جاهزة للعمل 🧭');
      } else {
        setTestResult(prev => ({ ...prev, orientation: 'يرجى السماح بالحساسات لتحديد القبلة' }));
      }
    } catch {
      setTestResult(prev => ({ ...prev, orientation: 'تعذر الوصول للحساسات' }));
    } finally {
      setActiveTest(null);
      await loadPermissions();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[3000] flex items-center justify-center p-3 sm:p-4 bg-black/60 dark:bg-black/75 backdrop-blur-sm" dir="rtl" onClick={onClose}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-xl max-h-[90vh] flex flex-col rounded-[32px] bg-[#fcfdff] dark:bg-[#1a1d24] border border-slate-200/90 dark:border-slate-800/90 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.25)] overflow-hidden text-slate-900 dark:text-slate-100"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200/60 dark:border-teal-800/60 flex items-center justify-center text-teal-700 dark:text-teal-300 shadow-xs">
                <ShieldCheck size={22} />
              </div>
              <div>
                <h2 className="text-base font-black font-amiri text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  مركز أذونات وصلاحيات الهاتف
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-200/60 dark:border-teal-800/60 font-sans font-bold">
                    الأمان والخصوصية
                  </span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">
                  إدارة إمكانية وصول التطبيق للموقع، الإشعارات، والحساسات
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
              title="إغلاق"
            >
              <X size={18} />
            </button>
          </div>

          {/* Toast Notification */}
          <AnimatePresence>
            {toastMsg && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mx-6 mt-3 p-3 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200/60 dark:border-teal-800/60 text-teal-800 dark:text-teal-200 text-xs flex items-center gap-2"
              >
                <Sparkles size={16} className="text-teal-600 dark:text-teal-400 shrink-0" />
                <span>{toastMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Content List */}
          <div className="flex-1 overflow-y-auto overscroll-contain touch-pan-y custom-scroll p-6 space-y-3.5">
            {/* Quick overview banner */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 flex items-start gap-3">
              <Info size={18} className="text-teal-600 dark:text-teal-400 mt-0.5 shrink-0" />
              <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-1">
                <p className="font-bold text-slate-900 dark:text-slate-100">بياناتك وموقعك مشفرة ومحفوظة على جهازك فقط 🔒</p>
                <p className="text-slate-500 dark:text-slate-400">
                  تطبيق «أجر» لا يجمع ولا يشارك أي بيانات شخصية أو إحداثيات مع أي طرف خارجي، وتُستخدم الصلاحيات محلياً فقط لتقديم مواقيت الصلاة والأذان.
                </p>
              </div>
            </div>

            {/* Permissions List */}
            {isLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
                <RefreshCw size={24} className="animate-spin text-teal-600 dark:text-teal-400" />
                <span className="text-xs">جاري فحص حالة أذونات الهاتف...</span>
              </div>
            ) : (
              permissions.map((perm) => {
                const isGranted = perm.status === 'granted';
                const isDenied = perm.status === 'denied';
                const isTesting = activeTest === perm.id;
                const resultText = testResult[perm.id];

                return (
                  <div
                    key={perm.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      isGranted 
                        ? 'bg-teal-50/40 dark:bg-teal-950/20 border-teal-200/60 dark:border-teal-800/40' 
                        : isDenied 
                        ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200/60 dark:border-rose-800/40' 
                        : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <span className="text-2xl shrink-0 select-none">{perm.icon}</span>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 font-sans">{perm.name}</h3>
                            <span
                              className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1 ${
                                isGranted
                                  ? 'bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-200 border border-teal-300 dark:border-teal-700'
                                  : isDenied
                                  ? 'bg-rose-100 dark:bg-rose-900/50 text-rose-800 dark:text-rose-200 border border-rose-300 dark:border-rose-700'
                                  : 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-700'
                              }`}
                            >
                              {isGranted && <Check size={10} />}
                              {isDenied && <AlertCircle size={10} />}
                              {isGranted ? 'ممنوح ومفعل' : isDenied ? 'مرفوض' : 'يحتاج للتفعيل'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">{perm.description}</p>
                        </div>
                      </div>

                      {/* Action Button */}
                      <div className="shrink-0 flex flex-col gap-1.5">
                        {perm.id === 'geolocation' && (
                          <button
                            onClick={handleRequestLocation}
                            disabled={isTesting}
                            className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95 ${
                              isGranted
                                ? 'bg-teal-100 hover:bg-teal-200 dark:bg-teal-900/40 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-200 border border-teal-300 dark:border-teal-700'
                                : 'bg-teal-600 hover:bg-teal-700 text-white'
                            }`}
                          >
                            {isTesting ? (
                              <RefreshCw size={12} className="animate-spin" />
                            ) : (
                              <MapPin size={12} />
                            )}
                            <span>{isGranted ? 'تحديث الموقع' : 'تفعيل الموقع'}</span>
                          </button>
                        )}

                        {perm.id === 'notifications' && (
                          <button
                            onClick={handleRequestNotifications}
                            disabled={isTesting}
                            className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95 ${
                              isGranted
                                ? 'bg-teal-100 hover:bg-teal-200 dark:bg-teal-900/40 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-200 border border-teal-300 dark:border-teal-700'
                                : 'bg-teal-600 hover:bg-teal-700 text-white'
                            }`}
                          >
                            {isTesting ? (
                              <RefreshCw size={12} className="animate-spin" />
                            ) : (
                              <Bell size={12} />
                            )}
                            <span>{isGranted ? 'إرسال تجريبي' : 'تفعيل الإشعارات'}</span>
                          </button>
                        )}

                        {perm.id === 'orientation' && (
                          <button
                            onClick={handleTestOrientation}
                            disabled={isTesting}
                            className="px-3.5 py-2 rounded-full text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                          >
                            <Compass size={12} />
                            <span>فحص الحساسات</span>
                          </button>
                        )}

                        {perm.id === 'vibration' && (
                          <button
                            onClick={handleTestVibration}
                            className="px-3.5 py-2 rounded-full text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                          >
                            <Zap size={12} />
                            <span>تجربة الاهتزاز</span>
                          </button>
                        )}

                        {perm.id === 'audio' && (
                          <button
                            onClick={handleTestAudio}
                            className="px-3.5 py-2 rounded-full text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                          >
                            <Volume2 size={12} />
                            <span>فحص الصوت</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Result message if any */}
                    {resultText && (
                      <div className="mt-2.5 pt-2.5 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-1.5 font-mono">
                        <CheckCircle2 size={13} className="text-teal-600 dark:text-teal-400 shrink-0" />
                        <span className="truncate">{resultText}</span>
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {/* Android instructions card */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <Smartphone size={14} className="text-teal-600 dark:text-teal-400" />
                كيفية إعادة تفعيل الأذونات في حال تم رفضها في أندرويد؟
              </h4>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                إذا قمت برفض إذن الموقع أو الإشعارات سابقاً، يمكنك فتح:
                <br />
                <span className="text-teal-700 dark:text-teal-300 font-bold">إعدادات الهاتف ⚙️ ⟵ التطبيقات ⟵ تطبيق أجر ⟵ الأذونات (Permissions)</span>
                <br />
                ثم تفعيل «الموقع الجغرافي» و«الإشعارات».
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-3 shrink-0">
            <button
              onClick={loadPermissions}
              className="px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700/60 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95"
            >
              <RefreshCw size={13} />
              <span>إعادة فحص الكل</span>
            </button>

            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              تم وحفظ
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default PermissionsManagerModal;
