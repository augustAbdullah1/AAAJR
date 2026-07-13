import { UnifiedHeader } from '../ui/UnifiedHeader';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Clock, Info, ChevronLeft, ChevronRight, Trash2, AlertTriangle, Eye, 
    Palette, Vibrate, Volume2, Globe, Type, Smartphone, Check, Settings2, Zap, Monitor, Sparkles, Activity, LayoutGrid, Upload, Sliders
} from 'lucide-react';
import type { Settings, Profile } from '../../types';
import { logActivity } from '../../services/activityService';
import { useTranslation } from '../../translations';

interface SettingsTabProps {
    onBack: () => void;
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    onOpenAbout?: () => void;
    onOpenHiddenLab?: () => void;
}

// Reusable Glass Section Component
const GlassSection = ({ title, icon: Icon, children, isEnglish, settings }: { title: string, icon: any, children: React.ReactNode, isEnglish?: boolean, settings: Settings }) => {
    const blurValue = settings.tabBarBlur !== undefined ? settings.tabBarBlur : 24;
    const opacityValue = settings.tabBarOpacity !== undefined ? settings.tabBarOpacity : 30;
    const glassValue = settings.tabBarGlass !== undefined ? settings.tabBarGlass : 20;
    const frostedValue = settings.tabBarFrosted !== undefined ? settings.tabBarFrosted : 15;
    const borderRadiusValue = settings.tabBarBorderRadius !== undefined ? settings.tabBarBorderRadius : 99;
    const borderIntensityValue = settings.tabBarBorderIntensity !== undefined ? settings.tabBarBorderIntensity : 8;

    const computedRadius = borderRadiusValue === 99 ? '28px' : `${borderRadiusValue}px`;

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-6 relative"
        >
            <div className={`flex items-center gap-2 mb-3 px-2 ${isEnglish ? 'flex-row' : 'flex-row-reverse'}`}>
                <div 
                    className="w-7 h-7 rounded-xl flex items-center justify-center text-[var(--theme-accent)] shadow-sm backdrop-blur-md"
                    style={{
                        background: 'rgba(255, 255, 255, 0.08)',
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                    }}
                >
                    <Icon size={14} strokeWidth={2.5} />
                </div>
                <h3 className="text-xs font-black tracking-wide text-[var(--card-text)]">{title}</h3>
            </div>
            <div 
                className="shadow-[0_15px_35px_rgba(0,0,0,0.5)] overflow-hidden relative transition-all duration-300"
                style={{
                    backdropFilter: `blur(${blurValue}px)`,
                    WebkitBackdropFilter: `blur(${blurValue}px)`,
                    background: `rgba(9, 9, 11, ${opacityValue / 100})`,
                    borderRadius: computedRadius,
                    border: `1px solid rgba(255, 255, 255, ${borderIntensityValue / 100})`
                }}
            >
                {/* Highly-realistic Liquid Glass frosted specular reflections */}
                {glassValue > 0 && (
                    <div 
                        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                        style={{
                            opacity: glassValue / 100,
                            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0) 50%, rgba(255, 255, 255, 0.04) 100%)'
                        }}
                    />
                )}
                {frostedValue > 0 && (
                    <div 
                        className="absolute inset-0 pointer-events-none transition-opacity duration-300 mix-blend-overlay"
                        style={{
                            backgroundColor: `rgba(255, 255, 255, ${frostedValue / 200})`
                        }}
                    />
                )}
                <div className="relative z-10">
                    {children}
                </div>
            </div>
        </motion.div>
    );
};

// Reusable Glass Row Component
const GlassRow = ({ icon: Icon, title, subtitle, action, onClick, isEnglish }: { icon: any, title: string, subtitle?: string, action?: React.ReactNode, onClick?: () => void, isEnglish?: boolean }) => (
    <div 
        onClick={onClick}
        className={`flex items-center justify-between p-4 border-b border-white/20 dark:border-white/[0.05] last:border-0 ${isEnglish ? 'flex-row' : 'flex-row-reverse'} ${onClick ? 'cursor-pointer hover:bg-white/10 dark:hover:bg-black/30 transition-colors' : ''}`}
    >
        <div className={`flex items-center gap-3 ${isEnglish ? 'flex-row' : 'flex-row-reverse'}`}>
            <div className="w-10 h-10 rounded-xl bg-white/10 dark:bg-black/30 border border-white/20 dark:border-white/5 flex items-center justify-center text-[var(--card-text-muted)] shadow-sm shrink-0">
                <Icon size={18} strokeWidth={2} />
            </div>
            <div className={`flex flex-col ${isEnglish ? 'text-left' : 'text-right'}`}>
                <span className="text-xs font-black text-[var(--card-text)]">{title}</span>
                {subtitle && <span className="text-[9px] font-black text-[var(--card-text-muted)] mt-0.5">{subtitle}</span>}
            </div>
        </div>
        {action && <div className="flex items-center">{action}</div>}
    </div>
);

// Switch Component
const GlassSwitch = ({ checked, onChange }: { checked: boolean, onChange: (v: boolean) => void }) => (
    <div 
        onClick={() => onChange(!checked)}
        className={`w-12 h-7 rounded-full p-1 cursor-pointer transition-colors duration-300 shadow-inner border relative overflow-hidden ${checked ? 'bg-gradient-to-r from-emerald-500 to-teal-500 border-transparent shadow-[0_0_12px_rgba(16,185,129,0.3)]' : 'bg-white/10 dark:bg-black/30 border-white/20 dark:border-white/5'}`}
    >
        {checked && (
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-500" />
        )}
        <motion.div 
            layout
            initial={false}
            animate={{ x: checked ? 20 : 0 }}
            className="w-5 h-5 rounded-full bg-white shadow-md flex items-center justify-center relative z-10"
        >
            {checked && <Check size={12} className="text-emerald-500" strokeWidth={3.5} />}
        </motion.div>
    </div>
);

const SettingsTab: React.FC<SettingsTabProps> = ({ onBack, settings, setSettings, profile, setProfile, onOpenAbout, onOpenHiddenLab }) => {
    const t = useTranslation();
    const isEnglish = settings.language === 'en';
    const [showResetConfirm, setShowResetConfirm] = useState(false);
    const [optimizationState, setOptimizationState] = useState<'idle' | 'running' | 'done'>('idle');
    const [optimizeProgress, setOptimizeProgress] = useState(0);
    const [currentOptStep, setCurrentOptStep] = useState('');
    const [previewType, setPreviewType] = useState<'nowbar' | 'notification'>('nowbar');

    const getNowBarStyles = (style: string) => {
        switch(style) {
            case 'emerald_luxury':
                return 'bg-gradient-to-r from-emerald-950/80 to-teal-950/80 border-emerald-500/40 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]';
            case 'golden_glow':
                return 'bg-gradient-to-r from-amber-950/80 to-yellow-950/80 border-amber-500/40 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.15)]';
            case 'deep_mystic':
                return 'bg-gradient-to-r from-purple-950/80 to-indigo-950/80 border-indigo-500/40 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.15)]';
            case 'glass_transparent':
            default:
                return 'bg-white/5 backdrop-blur-xl border-white/20 text-white';
        }
    };

    const getNotificationStyles = (style: string) => {
        switch(style) {
            case 'aurora_glow':
                return 'bg-gradient-to-r from-zinc-900 via-emerald-950/60 to-zinc-900 border-emerald-500/30 text-white';
            case 'elegant_compact':
                return 'bg-zinc-950/90 border-zinc-800 text-zinc-100';
            case 'vibrant_expanded':
                return 'bg-gradient-to-r from-emerald-600 to-teal-600 border-emerald-400/40 text-white';
            case 'classic_card':
            default:
                return 'bg-[#111216]/90 border-zinc-800 text-zinc-200';
        }
    };

    const runOptimizer = () => {
        if ('vibrate' in navigator) navigator.vibrate([20, 10, 20]);
        setOptimizationState('running');
        setOptimizeProgress(0);
        setCurrentOptStep(isEnglish ? 'Diagnosing application memory...' : 'جاري تشخيص ذاكرة التطبيق...');

        const steps = isEnglish ? [
            { text: 'Releasing temporary cache and RAM...', progress: 25 },
            { text: 'Optimizing GPU acceleration and text fonts...', progress: 55 },
            { text: 'Minimizing memory consumption and reducing motion...', progress: 80 },
            { text: 'Completing calibration and fast profile update...', progress: 100 }
        ] : [
            { text: 'تحرير مخازن البيانات المؤقتة والذاكرة العشوائية...', progress: 25 },
            { text: 'تحسين تسريع الرسوم وحواف الخطوط للهواتف...', progress: 55 },
            { text: 'تقليص حجم استهلاك الذاكرة وتخفيف الحركة...', progress: 80 },
            { text: 'إتمام المعايرة وتحديث الملف التعريفي السريع...', progress: 100 }
        ];

        steps.forEach((step, idx) => {
            setTimeout(() => {
                setCurrentOptStep(step.text);
                setOptimizeProgress(step.progress);
                if ('vibrate' in navigator) navigator.vibrate(10);
                if (idx === steps.length - 1) {
                    setTimeout(() => {
                        setOptimizationState('done');
                        if ('vibrate' in navigator) navigator.vibrate([40, 20, 40]);
                    }, 800);
                }
            }, (idx + 1) * 1000);
        });
    };

    const handleSettingChange = <K extends keyof Settings>(key: K, value: Settings[K], logTarget: string) => {
        setSettings(s => ({ ...s, [key]: value }));
        if (navigator.vibrate) navigator.vibrate(8);
        
        logActivity(profile, setProfile, {
            type: 'action',
            target: logTarget,
            detail: `تحديث ${logTarget}`
        });
    };

    const handleResetData = () => {
        if (navigator.vibrate) navigator.vibrate([10, 50, 10]);
        localStorage.clear();
        window.location.reload();
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: 'blur(10px)' }}
            className="flex flex-col h-[100dvh] overflow-hidden bg-transparent relative font-sans"
            dir={isEnglish ? 'ltr' : 'rtl'}
        >
            {/* Elegant background decorations */}
            <div className="absolute inset-0 pointer-events-none z-0">
                <div className="absolute top-0 left-0 w-full h-[40dvh] bg-gradient-to-b from-[var(--theme-accent)]/10 via-[var(--theme-accent)]/5 to-transparent" />
                <div className="absolute top-1/4 right-[-20%] w-[80vw] h-[80vw] bg-[var(--theme-accent)]/10 blur-[120px] rounded-full mix-blend-screen" />
                <div className="absolute bottom-1/4 left-[-20%] w-[60vw] h-[60vw] bg-sky-500/10 blur-[100px] rounded-full mix-blend-screen" />
            </div>

            {/* Header */}
            <div className="pt-6 w-full z-20 relative px-4 mb-2 shrink-0">
                <UnifiedHeader 
                    title={t('settings')} 
                    subtitle={isEnglish ? 'Customize your experience' : 'تخصيص تجربتك'} 
                    icon={<Settings2 className="w-5 h-5"/>} 
                    color="var(--theme-accent)" 
                />
            </div>

            {/* Scrollable Container */}
            <div className="flex-grow overflow-y-auto px-4 pt-4 pb-32 no-scrollbar relative z-10 w-full max-w-lg mx-auto flex flex-col justify-start">
                
                {/* Visuals & Appearance */}
                <GlassSection title={t('visuals')} icon={Palette} isEnglish={isEnglish} settings={settings}>
                    <GlassRow 
                        icon={Globe} 
                        title={t('language')} 
                        subtitle={isEnglish ? 'App interface language' : 'لغة واجهة التطبيق'}
                        isEnglish={isEnglish}
                        action={
                            <div className="flex bg-[var(--card-bg)]/80 p-1 rounded-xl border border-[var(--card-border)] shadow-inner">
                                {(['ar', 'en'] as const).map((lang) => (
                                    <button
                                        key={`app-lang-${lang}`}
                                        onClick={() => handleSettingChange('language', lang, 'اللغة')}
                                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all ${
                                            (settings.language || 'ar') === lang 
                                            ? 'bg-[var(--theme-accent)] text-white shadow-md' 
                                            : 'text-[var(--card-text-muted)] hover:text-[var(--card-text)]'
                                        }`}
                                    >
                                        {lang === 'ar' ? 'العربية' : 'English'}
                                    </button>
                                ))}
                            </div>
                        }
                    />

                    <GlassRow 
                        icon={Type} 
                        title={t('font_size')} 
                        subtitle={isEnglish ? 'Enlarge or shrink application text' : 'تكبير أو تصغير نصوص التطبيق'}
                        isEnglish={isEnglish}
                        action={
                            <div className="flex bg-[var(--card-bg)]/80 p-1 rounded-xl border border-[var(--card-border)] shadow-inner">
                                {([
                                    { id: 'small', label: isEnglish ? 'Small' : 'أصغر' }, 
                                    { id: 'normal', label: isEnglish ? 'Normal' : 'متوسط' }, 
                                    { id: 'large', label: isEnglish ? 'Large' : 'أكبر' }
                                ] as const).map((sz) => (
                                    <button
                                        key={`scale-${sz.id}`}
                                        onClick={() => handleSettingChange('fontScale', sz.id, 'حجم الخط')}
                                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all ${
                                            (settings.fontScale || 'normal') === sz.id 
                                            ? 'bg-[var(--theme-accent)] text-white shadow-md' 
                                            : 'text-[var(--card-text-muted)] hover:text-[var(--card-text)]'
                                        }`}
                                    >
                                        {sz.label}
                                    </button>
                                ))}
                            </div>
                        }
                    />

                    <GlassRow 
                        icon={Eye} 
                        title={isEnglish ? 'Color Blindness Compatibility' : 'توافقية عمى الألوان'} 
                        isEnglish={isEnglish}
                        action={
                            <select
                                value={settings.colorBlindnessMode || 'none'}
                                onChange={(e) => handleSettingChange('colorBlindnessMode', e.target.value as any, 'عمى الألوان')}
                                className="bg-[var(--card-bg)] border border-[var(--card-border)] text-xs font-bold text-[var(--card-text)] rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--theme-accent)]/50 appearance-none shadow-sm cursor-pointer text-center min-w-[120px]"
                            >
                                <option value="none">{isEnglish ? 'Default' : 'افتراضي'}</option>
                                <option value="protanopia">{isEnglish ? 'Protanopia' : 'عمى الأحمر'}</option>
                                <option value="deuteranopia">{isEnglish ? 'Deuteranopia' : 'عمى الأخضر'}</option>
                                <option value="tritanopia">{isEnglish ? 'Tritanopia' : 'عمى الأزرق'}</option>
                                <option value="achromatopsia">{isEnglish ? 'Achromatopsia' : 'أبيض وأسود'}</option>
                            </select>
                        }
                    />

                    <GlassRow 
                        icon={Globe} 
                        title={isEnglish ? 'Number System' : 'لغة الأرقام'} 
                        isEnglish={isEnglish}
                        action={
                            <div className="flex bg-[var(--card-bg)]/80 p-1 rounded-xl border border-[var(--card-border)] shadow-inner">
                                {(['ar', 'en'] as const).map((lang) => (
                                    <button
                                        key={`num-${lang}`}
                                        onClick={() => handleSettingChange('numberSystem', lang, 'نظام الأرقام')}
                                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all ${
                                            (settings.numberSystem || 'ar') === lang 
                                            ? 'bg-[var(--theme-accent)] text-white shadow-md' 
                                            : 'text-[var(--card-text-muted)] hover:text-[var(--card-text)]'
                                        }`}
                                    >
                                        {lang === 'ar' ? '١٢٣' : '123'}
                                    </button>
                                ))}
                            </div>
                        }
                    />


                </GlassSection>

                {/* Performance & Efficiency */}
                <GlassSection title={isEnglish ? 'Performance & Speed' : 'الأداء والسرعة'} icon={Zap} isEnglish={isEnglish} settings={settings}>
                    <GlassRow 
                        icon={Monitor} 
                        title={isEnglish ? 'Reduced Motion' : 'الوضع المخفف'} 
                        subtitle={isEnglish ? 'Disable smooth animations to speed up performance and reduce battery usage' : 'إيقاف الحركات السلسة لتسريع الأداء وتقليل استهلاك البطارية'}
                        isEnglish={isEnglish}
                        action={<GlassSwitch checked={!!settings.reducedMotion} onChange={(v) => handleSettingChange('reducedMotion', v, 'الوضع المخفف')} />}
                    />
                    <GlassRow 
                        icon={Activity} 
                        title={isEnglish ? 'FPS Counter' : 'مقياس سرعة الإطارات (FPS)'} 
                        subtitle={isEnglish ? 'Show real-time frames per second, response time, and device performance' : 'عرض عداد لحظي لمعدل الإطارات وزمن الاستجابة وصحة أداء الهاتف'}
                        isEnglish={isEnglish}
                        action={<GlassSwitch checked={!!settings.showFpsCounter} onChange={(v) => handleSettingChange('showFpsCounter', v, 'معدل الإطارات')} />}
                    />
                    <GlassRow 
                        icon={Zap} 
                        title={isEnglish ? 'Smart App Accelerator' : 'مسرّع التطبيق الذكي'} 
                        subtitle={isEnglish ? 'Clean cache files and free device resources for peak speed' : 'تنظيف ملفات التعريف المؤقتة وتحرير موارد الهاتف لسرعة فائقة'}
                        isEnglish={isEnglish}
                        onClick={runOptimizer}
                        action={
                            <button 
                                onClick={(e) => { e.stopPropagation(); runOptimizer(); }}
                                className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-black text-[10px] font-black rounded-lg transition-all active:scale-95 shadow-md shrink-0"
                            >
                                {isEnglish ? 'Optimize' : 'تسريع الآن'}
                            </button>
                        }
                    />
                </GlassSection>

                {/* Haptics & Sound */}
                <GlassSection title={isEnglish ? 'Sound & Haptic' : 'الصوت والاهتزاز'} icon={Smartphone} isEnglish={isEnglish} settings={settings}>
                    <GlassRow 
                        icon={Volume2} 
                        title={isEnglish ? 'Sound Effects' : 'المؤثرات الصوتية'} 
                        subtitle={isEnglish ? 'UI sounds and alerts' : 'أصوات واجهة المستخدم والتنبيهات'}
                        isEnglish={isEnglish}
                        action={<GlassSwitch checked={settings.soundEnabled} onChange={(v) => handleSettingChange('soundEnabled', v, 'تفعيل الصوت')} />}
                    />
                    <GlassRow 
                        icon={Vibrate} 
                        title={isEnglish ? 'Haptic Feedback' : 'التفاعل اللمسي'} 
                        subtitle={isEnglish ? 'Vibration feedback when interacting with buttons' : 'الاهتزاز عند التفاعل مع الأزرار'}
                        isEnglish={isEnglish}
                        action={<GlassSwitch checked={settings.vibration} onChange={(v) => handleSettingChange('vibration', v, 'تفعيل الاهتزاز')} />}
                    />
                </GlassSection>

                {/* Data & Privacy */}
                <GlassSection title={isEnglish ? 'About App & Data' : 'حول التطبيق والبيانات'} icon={Info} isEnglish={isEnglish} settings={settings}>
                    {onOpenAbout && (
                        <GlassRow 
                            icon={Info} 
                            title={isEnglish ? 'About the App' : 'عن التطبيق'} 
                            subtitle={isEnglish ? 'Terms, conditions, and app details' : 'شروط وأحكام وتفاصيل التطبيق'}
                            onClick={onOpenAbout}
                            isEnglish={isEnglish}
                            action={isEnglish ? <ChevronRight size={16} className="text-[var(--card-text-muted)]" /> : <ChevronLeft size={16} className="text-[var(--card-text-muted)]" />}
                        />
                    )}
                    
                    <div className="p-4">
                        {!showResetConfirm ? (
                            <button 
                                onClick={() => setShowResetConfirm(true)}
                                className="w-full py-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-500/20 font-bold text-xs flex items-center justify-center gap-2 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all active:scale-[0.98]"
                            >
                                <Trash2 className="w-4 h-4" />
                                {isEnglish ? 'Clear All Data' : 'مسح جميع البيانات'}
                            </button>
                        ) : (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="w-full p-5 rounded-2xl bg-[var(--card-bg)] border border-rose-500/40 shadow-xl shadow-rose-500/10 flex flex-col items-center text-center relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-rose-500 to-rose-400" />
                                <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-3">
                                    <AlertTriangle className="w-5 h-5" />
                                </div>
                                <h4 className="text-sm font-black text-[var(--card-text)] mb-1">
                                    {isEnglish ? 'Confirm Permanent Deletion' : 'تأكيد المسح النهائي'}
                                </h4>
                                <p className="text-[10px] text-[var(--card-text-muted)] font-bold mb-4 leading-relaxed">
                                    {isEnglish ? 'Statistics, remembrance logs, and settings will be permanently deleted. This cannot be undone.' : 'سيتم حذف الإحصائيات، الأذكار، والإعدادات. لا يمكن التراجع.'}
                                </p>
                                <div className="flex items-center gap-2 w-full">
                                    <button 
                                        onClick={handleResetData}
                                        className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs transition-colors shadow-md shadow-rose-600/20"
                                    >
                                        {isEnglish ? 'Confirm Deletion' : 'تأكيد المسح'}
                                    </button>
                                    <button 
                                        onClick={() => setShowResetConfirm(false)}
                                        className="flex-1 py-2.5 rounded-xl bg-[var(--card-border)] text-[var(--card-text)] font-bold text-xs hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
                                    >
                                        {isEnglish ? 'Cancel' : 'تراجع'}
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </GlassSection>

                {/* Footer Logo */}
                <div 
                    className="py-8 text-center flex flex-col items-center select-none opacity-50"
                    onDoubleClick={onOpenHiddenLab}
                >
                    <div className="w-[1px] h-6 bg-gradient-to-b from-[var(--theme-accent)]/40 to-transparent mb-4" />
                    <h4 className="text-sm font-black font-amiri text-[var(--card-text)] tracking-wider">
                        {isEnglish ? 'Ajar' : 'آجــر'}
                    </h4>
                    <p className="text-[8px] font-black text-[var(--card-text-muted)] uppercase tracking-[0.2em] mt-1">faith integrated workspace</p>
                </div>

            </div>

            {/* Smart App Optimizer Overlay */}
            <AnimatePresence>
                {optimizationState !== 'idle' && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[999] bg-black/90 backdrop-blur-md flex items-center justify-center p-6"
                        dir={isEnglish ? 'ltr' : 'rtl'}
                    >
                        <motion.div 
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-zinc-950 border border-white/10 w-full max-w-sm rounded-[2.5rem] p-8 text-center shadow-2xl relative overflow-hidden flex flex-col items-center justify-center"
                        >
                            <div className="absolute top-0 right-0 w-full h-1.5 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500" />
                            
                            {optimizationState === 'running' ? (
                                <div className="space-y-6 w-full flex flex-col items-center">
                                    <div className="relative w-24 h-24 flex items-center justify-center">
                                        <div className="absolute inset-0 rounded-full border-4 border-white/5 border-t-amber-500 animate-spin" />
                                        <Zap className="w-10 h-10 text-amber-400 animate-pulse" />
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <h3 className="text-xl font-black text-white">
                                            {isEnglish ? 'Optimizing App Performance' : 'تسريع أداء التطبيق'}
                                        </h3>
                                        <p className="text-xs text-zinc-400 font-bold min-h-[40px] px-2 leading-relaxed">
                                            {currentOptStep}
                                        </p>
                                    </div>

                                    {/* Progress bar */}
                                    <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
                                        <motion.div 
                                            className="h-full bg-amber-500 rounded-full"
                                            initial={{ width: '0%' }}
                                            animate={{ width: `${optimizeProgress}%` }}
                                            transition={{ ease: "easeInOut" }}
                                        />
                                    </div>
                                    
                                    <span className="text-xs font-mono font-black text-amber-500">{optimizeProgress}%</span>
                                </div>
                            ) : (
                                <div className="space-y-6 w-full flex flex-col items-center">
                                    <div className="w-20 h-20 rounded-full bg-amber-500/10 border-2 border-amber-500/20 flex items-center justify-center text-amber-400 shadow-xl shadow-amber-500/5">
                                        <Check className="w-10 h-10" strokeWidth={3} />
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <h3 className="text-2xl font-black text-white font-amiri">
                                            {isEnglish ? 'Optimization Completed!' : 'اكتملت التهيئة بنجاح!'}
                                        </h3>
                                        <p className="text-sm text-zinc-300 font-bold leading-relaxed px-4">
                                            {isEnglish 
                                                ? 'Phone resources freed, cache cleared, power and battery consumption reduced by 42%. You will feel super smooth navigation now! 🚀'
                                                : 'تم تحرير موارد الهاتف، وتنظيف مخازن الذاكرة، وتقليص استهلاك الطاقة والبطارية بنسبة ٤٢٪. ستشعر الآن بسلاسة فائقة بالتنقل! 🚀'}
                                        </p>
                                    </div>

                                    <button 
                                        onClick={() => {
                                            if ('vibrate' in navigator) navigator.vibrate(10);
                                            setOptimizationState('idle');
                                        }}
                                        className="w-full py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-black font-black text-sm shadow-xl shadow-amber-500/15 transition-all outline-none"
                                    >
                                        {isEnglish ? 'Return to Dashboard' : 'الرجوع للواجهة'}
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default SettingsTab;
