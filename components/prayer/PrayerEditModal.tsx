import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Clock, Bell, BellOff, Volume2, Play, Pause, Square, Check, X, RotateCcw, 
    Sparkles, Sunrise, Sun, Sunset, Moon, Sliders, Shield, AlertCircle
} from 'lucide-react';
import type { Settings } from '../../types';
import { addMinutesToTimeString } from '../../services/prayerTimeService';
import { ATHAN_VOICES, AthanVoiceItem } from '../tabs/SettingsTab';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { Portal } from '../ui/Portal';
import { M3Switch } from '../ui/m3/M3Switch';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    prayerKey: string; // 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha'
    prayerName: string;
    prayerNameEn: string;
    baseTime: string; // "05:12" (24h)
    settings: Settings;
    setSettings?: React.Dispatch<React.SetStateAction<Settings>>;
    setIsTabBarVisible?: (visible: boolean) => void;
    onSaved?: () => void;
}

export const PrayerEditModal: React.FC<Props> = ({
    isOpen,
    onClose,
    prayerKey,
    prayerName,
    prayerNameEn,
    baseTime,
    settings,
    setSettings,
    setIsTabBarVisible,
    onSaved
}) => {
    useBodyScrollLock(isOpen);
    const prayerKeyLower = (prayerKey || 'fajr').toLowerCase() as 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
    
    // Read current offset from settings
    const currentOffsets = settings?.manualPrayerOffsets || { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
    const initialOffset = currentOffsets[prayerKeyLower] || 0;

    // Read current notification status for this prayer
    const isNotificationEnabled = settings ? (settings as any)[`notify${prayerKey}`] !== false : true;

    // Read current custom athan voice for this prayer (or fallback to global athanVoice)
    const currentVoiceId = (settings as any)?.prayerAthanVoices?.[prayerKeyLower] || settings?.athanVoice || 'makkah';

    // State
    const [offsetMinutes, setOffsetMinutes] = useState<number>(initialOffset);
    const [isNotificationOn, setIsNotificationOn] = useState<boolean>(isNotificationEnabled);
    const [selectedVoiceId, setSelectedVoiceId] = useState<string>(currentVoiceId);
    const [earlyReminder, setEarlyReminder] = useState<boolean>(
        Boolean((settings as any)?.prayerEarlyReminders?.[prayerKeyLower])
    );
    const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
    const [saveSuccess, setSaveSuccess] = useState(false);

    const audioRef = useRef<HTMLAudioElement | null>(null);

    // Sync state when modal opens or prayer changes
    useEffect(() => {
        if (isOpen) {
            const offs = settings?.manualPrayerOffsets || { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
            setOffsetMinutes(offs[prayerKeyLower] || 0);
            setIsNotificationOn((settings as any)?.[`notify${prayerKey}`] !== false);
            setSelectedVoiceId((settings as any)?.prayerAthanVoices?.[prayerKeyLower] || settings?.athanVoice || 'makkah');
            setEarlyReminder(Boolean((settings as any)?.prayerEarlyReminders?.[prayerKeyLower]));
            setSaveSuccess(false);
            
            // Hide TabBar when modal opens
            if (setIsTabBarVisible) {
                setIsTabBarVisible(false);
            }
        } else {
            stopAudio();
            // Restore TabBar when modal closes
            if (setIsTabBarVisible) {
                setIsTabBarVisible(true);
            }
        }
    }, [isOpen, prayerKeyLower, settings]);

    // Audio Player Preview Management
    const stopAudio = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
        }
        setPlayingVoiceId(null);
    };

    const playVoicePreview = (voice: AthanVoiceItem) => {
        if (playingVoiceId === voice.id) {
            stopAudio();
            return;
        }

        stopAudio();
        setPlayingVoiceId(voice.id);

        if (voice.isSynthesized || !voice.audioUrl) {
            // Web Audio Synthesizer fallback
            playSynthesizedTone(voice.id);
            setTimeout(() => setPlayingVoiceId(null), 3000);
            return;
        }

        try {
            const audio = new Audio(voice.audioUrl);
            audioRef.current = audio;
            audio.play().catch((err) => {
                console.warn('Audio play error, fallback to synth:', err);
                playSynthesizedTone(voice.id);
            });
            audio.onended = () => {
                setPlayingVoiceId(null);
            };
        } catch (e) {
            playSynthesizedTone(voice.id);
            setTimeout(() => setPlayingVoiceId(null), 3000);
        }
    };

    const playSynthesizedTone = (id: string) => {
        try {
            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const now = ctx.currentTime;
            const notes = id === 'soft_chime'
                ? [523.25, 659.25, 783.99, 1046.50]
                : [329.63, 349.23, 392.00, 440.00, 392.00, 349.23, 329.63];

            notes.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = id === 'soft_chime' ? 'sine' : 'triangle';
                osc.frequency.setValueAtTime(freq, now + i * 0.35);
                gain.gain.setValueAtTime(0.2, now + i * 0.35);
                gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.35 + 0.7);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + i * 0.35);
                osc.stop(now + i * 0.35 + 0.75);
            });
        } catch (e) {
            console.error(e);
        }
    };

    // Calculate Resulting Adjusted Time
    const adjustedTime24 = addMinutesToTimeString(baseTime, offsetMinutes);
    const formatTo12Hour = (time24: string) => {
        if (!time24 || !time24.includes(':')) return time24;
        const [hStr, mStr] = time24.split(':');
        let h = parseInt(hStr, 10);
        const m = mStr;
        const isPM = h >= 12;
        if (h === 0) h = 12;
        else if (h > 12) h -= 12;
        return `${String(h).padStart(2, '0')}:${m} ${isPM ? 'م' : 'ص'}`;
    };

    const handleSave = () => {
        if ('vibrate' in navigator) navigator.vibrate(15);
        stopAudio();

        if (setSettings) {
            setSettings(prev => {
                const prevOffsets = prev.manualPrayerOffsets || { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
                const newOffsets = {
                    ...prevOffsets,
                    [prayerKeyLower]: offsetMinutes
                };

                const prevVoices = (prev as any).prayerAthanVoices || {};
                const newVoices = {
                    ...prevVoices,
                    [prayerKeyLower]: selectedVoiceId
                };

                const prevReminders = (prev as any).prayerEarlyReminders || {};
                const newReminders = {
                    ...prevReminders,
                    [prayerKeyLower]: earlyReminder
                };

                const updated = {
                    ...prev,
                    manualPrayerOffsets: newOffsets,
                    [`notify${prayerKey}`]: isNotificationOn,
                    prayerAthanVoices: newVoices,
                    prayerEarlyReminders: newReminders
                };

                try {
                    localStorage.setItem('ajar_settings', JSON.stringify(updated));
                } catch (e) {
                    console.error('Failed to save updated settings to storage', e);
                }

                return updated;
            });
        }

        setSaveSuccess(true);
        window.dispatchEvent(new CustomEvent('prayer-times-updated'));

        if (onSaved) {
            onSaved();
        }

        setTimeout(() => {
            onClose();
        }, 600);
    };

    const getPrayerIcon = () => {
        switch (prayerKeyLower) {
            case 'fajr': return <Sunrise className="w-5 h-5 text-indigo-300" />;
            case 'sunrise': return <Sunrise className="w-5 h-5 text-rose-300" />;
            case 'dhuhr': return <Sun className="w-5 h-5 text-sky-300" />;
            case 'asr': return <Sun className="w-5 h-5 text-amber-300" />;
            case 'maghrib': return <Sunset className="w-5 h-5 text-orange-300" />;
            case 'isha': return <Moon className="w-5 h-5 text-cyan-300" />;
            default: return <Clock className="w-5 h-5 text-amber-300" />;
        }
    };

    if (!isOpen) return null;

    return (
        <Portal>
            <AnimatePresence>
                <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-md overflow-hidden">
                <motion.div
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: '100%', opacity: 0 }}
                    transition={{ type: 'spring', damping: 28, stiffness: 320 }}
                    className="w-full max-w-lg bg-white/95 dark:bg-[#191b22]/95 backdrop-blur-2xl border border-slate-200/80 dark:border-white/[0.08] rounded-t-[32px] sm:rounded-[30px] p-5 sm:p-6 text-start shadow-[0_24px_64px_-12px_rgba(0,0,0,0.25),0_8px_24px_-6px_rgba(0,0,0,0.1)] dark:shadow-[0_32px_80px_-16px_rgba(0,0,0,0.85)] relative max-h-[92vh] flex flex-col justify-between overflow-hidden text-slate-900 dark:text-slate-100"
                    dir="rtl"
                >
                    {/* Top Accent Gradient Bar */}
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-teal-400 opacity-90 pointer-events-none" />

                    {/* Material 3 Top Indicator for mobile */}
                    <div className="w-10 h-1.5 bg-slate-300 dark:bg-white/20 rounded-full mx-auto mb-3 sm:hidden shrink-0" />

                    {/* Top Header */}
                    <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-white/[0.06] relative z-10 shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-[14px] bg-blue-500/10 dark:bg-blue-400/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-2xs">
                                {getPrayerIcon()}
                            </div>
                            <div>
                                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-slate-100 font-amiri flex items-center gap-2">
                                    <span>تعديل توقيت {prayerName}</span>
                                    <span className="text-[10px] font-sans font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                                        {prayerNameEn}
                                    </span>
                                </h3>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                                    ضبط الدقائق واختيار صوت الأذان والتنبيهات المخصصة
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={() => {
                                stopAudio();
                                onClose();
                            }}
                            className="w-8.5 h-8.5 rounded-full bg-slate-100/90 hover:bg-slate-200 dark:bg-white/[0.07] dark:hover:bg-white/[0.14] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer active:scale-90 shadow-2xs"
                            title="إغلاق"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Scrollable Modal Body */}
                    <div className="flex-1 overflow-y-auto overscroll-contain touch-pan-y custom-scroll py-4 space-y-4 relative z-10 pr-0.5">
                        
                        {/* 1. Time Offset Comparison Box */}
                        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                                    <span>تعديل موعد الصلاة بالدقائق:</span>
                                </span>
                                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                                    offsetMinutes > 0 
                                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300/80 dark:border-emerald-800/80' 
                                        : offsetMinutes < 0 
                                        ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300/80 dark:border-rose-800/80'
                                        : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300/80 dark:border-slate-700'
                                }`}>
                                    {offsetMinutes > 0 ? `+${offsetMinutes} دقيقة` : offsetMinutes < 0 ? `${offsetMinutes} دقيقة` : 'مطابق للحساب الفلكي'}
                                </span>
                            </div>

                            {/* Live Time Comparison */}
                            <div className="grid grid-cols-2 gap-3 my-2 text-center">
                                <div className="p-3 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700/60">
                                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-0.5">الوقت الفلكي الأصلي</div>
                                    <div className="text-base font-black font-mono text-slate-700 dark:text-slate-300" dir="ltr">
                                        {formatTo12Hour(baseTime)}
                                    </div>
                                </div>

                                <div className="p-3 rounded-xl bg-teal-50/80 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/60 shadow-xs">
                                    <div className="text-[10px] text-teal-700 dark:text-teal-300 font-bold mb-0.5">الوقت بعد التعديل</div>
                                    <div className="text-base font-black font-mono text-teal-800 dark:text-teal-200" dir="ltr">
                                        {formatTo12Hour(adjustedTime24)}
                                    </div>
                                </div>
                            </div>

                            {/* Tactile +/- Control Buttons */}
                            <div className="flex items-center justify-center gap-2 mt-3 pt-2.5 border-t border-slate-200/80 dark:border-slate-700/60">
                                <button
                                    onClick={() => setOffsetMinutes(prev => Math.max(-60, prev - 5))}
                                    className="px-3 py-1.5 rounded-xl bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-700/80 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 font-bold text-xs active:scale-95 transition-all cursor-pointer"
                                >
                                    -5 د
                                </button>
                                <button
                                    onClick={() => setOffsetMinutes(prev => Math.max(-60, prev - 1))}
                                    className="w-10 h-10 rounded-xl bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-700/80 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 font-black text-lg active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                                >
                                    -
                                </button>

                                <button
                                    onClick={() => setOffsetMinutes(0)}
                                    className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer border border-slate-200 dark:border-slate-700"
                                    title="إعادة ضبط للوقت الفلكي"
                                >
                                    <RotateCcw className="w-3 h-3 text-slate-500" />
                                    <span>تصفير</span>
                                </button>

                                <button
                                    onClick={() => setOffsetMinutes(prev => Math.min(60, prev + 1))}
                                    className="w-10 h-10 rounded-xl bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-700/80 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 font-black text-lg active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                                >
                                    +
                                </button>
                                <button
                                    onClick={() => setOffsetMinutes(prev => Math.min(60, prev + 5))}
                                    className="px-3 py-1.5 rounded-xl bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-700/80 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 font-bold text-xs active:scale-95 transition-all cursor-pointer"
                                >
                                    +5 د
                                </button>
                            </div>
                        </div>

                        {/* 2. Notification & Adhan Master Toggle */}
                        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                                    isNotificationOn 
                                        ? 'bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800' 
                                        : 'bg-slate-200/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                }`}>
                                    {isNotificationOn ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">تنبيه دخول وقت {prayerName}</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">تشغيل صوت الأذان أو التنبيه عند حلول الوقت</div>
                                </div>
                            </div>

                            {/* M3 Switch Component with Icons */}
                            <M3Switch
                                checked={isNotificationOn}
                                onChange={setIsNotificationOn}
                            />
                        </div>

                        {/* 3. Athan Voice / Sound Picker */}
                        {isNotificationOn && (
                            <div className="space-y-2.5">
                                <div className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between px-1">
                                    <span>صوت الأذان والتنبيه المخصص لـ {prayerName}:</span>
                                    <span className="text-[10px] text-teal-600 dark:text-teal-400 font-medium">معاينة فورية 🔊</span>
                                </div>

                                <div className="space-y-2">
                                    {ATHAN_VOICES.map((voice) => {
                                        const isSelected = selectedVoiceId === voice.id;
                                        const isPlaying = playingVoiceId === voice.id;

                                        return (
                                            <div
                                                key={voice.id}
                                                onClick={() => {
                                                    setSelectedVoiceId(voice.id);
                                                    if ('vibrate' in navigator) navigator.vibrate(8);
                                                }}
                                                className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                                                    isSelected
                                                        ? 'bg-teal-50/90 dark:bg-teal-950/40 border-teal-500/80 shadow-xs'
                                                        : 'bg-white dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                                                }`}
                                            >
                                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                                    <span className="text-xl shrink-0">{voice.icon}</span>
                                                    <div className="min-w-0 flex-1 text-start">
                                                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate flex items-center gap-1.5">
                                                            <span>{voice.label}</span>
                                                            {isSelected && <Check className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />}
                                                        </div>
                                                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                                            {voice.muadhin}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Audio Preview Play/Stop Button */}
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        playVoicePreview(voice);
                                                    }}
                                                    className={`p-2.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
                                                        isPlaying
                                                            ? 'bg-teal-600 text-white border-teal-500 animate-pulse'
                                                            : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600'
                                                    }`}
                                                    title={isPlaying ? 'إيقاف المعاينة' : 'استماع للمعاينة'}
                                                >
                                                    {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* 4. Early Reminder Toggle */}
                        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between">
                            <div>
                                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">تنبيه مبكر قبل الصلاة (بـ ١٥ دقيقة)</div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400">إشعار هادئ للاستعداد والوضوء قبل دخول الوقت</div>
                            </div>

                            <button
                                onClick={() => setEarlyReminder(!earlyReminder)}
                                className={`w-13 h-7 rounded-full p-1 transition-colors cursor-pointer flex items-center ${
                                    earlyReminder ? 'bg-teal-600 dark:bg-teal-500 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                                }`}
                                aria-label="تنبيه مبكر"
                            >
                                <motion.div 
                                    layout
                                    className="w-5 h-5 rounded-full bg-white shadow-xs" 
                                />
                            </button>
                        </div>

                    </div>

                    {/* Bottom Action Footer */}
                    <div className="pt-3.5 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center gap-2.5 relative z-10 shrink-0">
                        <button
                            onClick={handleSave}
                            disabled={saveSuccess}
                            className="flex-1 py-3 px-4 rounded-2xl bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600 text-white font-black text-sm flex items-center justify-center gap-2 shadow-sm active:scale-98 transition-all cursor-pointer font-amiri"
                        >
                            {saveSuccess ? (
                                <>
                                    <Check className="w-4 h-4 text-white stroke-[3]" />
                                    <span>تم حفظ الإعدادات بنجاح!</span>
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-4 h-4 text-white" />
                                    <span>حفظ التغييرات والتنبيهات</span>
                                </>
                            )}
                        </button>

                        <button
                            onClick={() => {
                                stopAudio();
                                onClose();
                            }}
                            className="py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer border border-slate-200/80 dark:border-slate-700"
                        >
                            إلغاء
                        </button>
                    </div>

                </motion.div>
            </div>
        </AnimatePresence>
        </Portal>
    );
};
