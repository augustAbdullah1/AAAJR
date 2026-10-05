// components/modals/OnboardingModal.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Sparkles, User, Type, Palette, Check, ChevronRight, ChevronLeft, 
    Upload, Eye, MapPin, Sliders, Volume2, Vibrate, 
    BookOpen, ShieldCheck, Heart, Camera, Compass, RefreshCw, X,
    Sun, Moon, Smartphone, Bell, Clock, Compass as CompassIcon, Flame, Star,
    Target, CheckCircle2, ChevronDown
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { Settings, Profile, PrayerMethod, AppStyle } from '../../types';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { triggerHaptic } from '../../utils/haptics';
import { M3_SPRINGS } from '../../utils/m3Motion';
import { toArabicNumerals } from '../../translations';

interface OnboardingModalProps {
    isOpen: boolean;
    onClose: () => void;
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
}

const DEFAULT_AVATARS = [
    { url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200', label: 'المسجد الحرام' },
    { url: 'https://images.unsplash.com/photo-1590076175571-4b5459efb08c?auto=format&fit=crop&q=80&w=200', label: 'المسجد النبوي' },
    { url: 'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&q=80&w=200', label: 'المصحف الشريف' },
    { url: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&q=80&w=200', label: 'محراب وقوس إسلامي' },
    { url: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&q=80&w=200', label: 'فانوس الإيمان' },
    { url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&q=80&w=200', label: 'زخرفة إسلامية ذهبية' },
];

const PRESET_MOTTOS = [
    'اللهم أعني على ذكرك وشكرك وحسن عبادتك',
    'رب اشرح لي صدري ويسر لي أمري',
    'اللهم إني أسألك الهدى والتقى والعفاف والغنى',
    'سبحان الله وبحمده، سبحان الله العظيم',
    'حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم'
];

const POPULAR_CITIES = [
    { name: 'مكة المكرمة', country: 'السعودية', lat: 21.4225, lng: 39.8262 },
    { name: 'المدينة المنورة', country: 'السعودية', lat: 24.4672, lng: 39.6111 },
    { name: 'القدس الشريف', country: 'فلسطين', lat: 31.7683, lng: 35.2137 },
    { name: 'الرياض', country: 'السعودية', lat: 24.7136, lng: 46.6753 },
    { name: 'جدة', country: 'السعودية', lat: 21.5433, lng: 39.1728 },
    { name: 'القاهرة', country: 'مصر', lat: 30.0444, lng: 31.2357 },
    { name: 'دبي', country: 'الإمارات', lat: 25.2048, lng: 55.2708 },
    { name: 'الكويت', country: 'الكويت', lat: 29.3759, lng: 47.9774 },
    { name: 'عمّان', country: 'الأردن', lat: 31.9454, lng: 35.9284 },
    { name: 'إسطنبول', country: 'تركيا', lat: 41.0082, lng: 28.9784 },
    { name: 'الدار البيضاء', country: 'المغرب', lat: 33.5731, lng: -7.5898 },
];

const QURAN_FONTS = [
    { id: 'Amiri', name: 'الخط الأميري الأصيل', desc: 'خط نسخ كلاسيكي فاخر مريح جداً للقراءة والتدبر' },
    { id: 'Uthmani', name: 'الرسم العثماني المعتمد', desc: 'رسم المصاحف الشريفة المعتمد في مجمع الملك فهد' },
    { id: 'Tajawal', name: 'خط تجوال الحديث', desc: 'خط عصري مبسط ومريح ومناسب لشاشات الهواتف' },
    { id: 'Cairo', name: 'خط القاهرة المتزن', desc: 'خط هندسي أنيق ذو وضوح عالٍ وزوايا متناسقة' },
];

const APP_FONTS = [
    { id: 'Thmanyah', name: 'خط ثمانية الأصيل (Thmanyah)', desc: 'الخط الرسمي الأنيق المعتمد لتطبيق آجر' },
    { id: 'Tajawal', name: 'خط تجوال (Tajawal)', desc: 'خط عصري انسيابي ومتزن' },
    { id: 'Cairo', name: 'خط القاهرة (Cairo)', desc: 'خط عريض وواضح جداً' },
    { id: 'Inter', name: 'خط Inter الرقمي', desc: 'خط قياسي عالمي متقن' },
];

const ACCENT_COLORS = [
    { id: '#0b57d0', nameAr: 'أزرق سماوي M3', bg: 'bg-[#0b57d0]' },
    { id: '#059669', nameAr: 'زمرد نبوي شريف', bg: 'bg-[#059669]' },
    { id: '#d97706', nameAr: 'ذهب أندلسي ملكي', bg: 'bg-[#d97706]' },
    { id: '#7c3aed', nameAr: 'أرجواني إمبراطوري', bg: 'bg-[#7c3aed]' },
    { id: '#e11d48', nameAr: 'ياقوت أحمر', bg: 'bg-[#e11d48]' },
];

const PRAYER_METHODS: { id: PrayerMethod; name: string; region: string }[] = [
    { id: 4, name: 'أم القرى (مكة المكرمة)', region: 'المملكة العربية السعودية والخليج العربي' },
    { id: 3, name: 'رابطة العالم الإسلامي (MWL)', region: 'أوروبا وأغلب دول العالم' },
    { id: 2, name: 'الهيئة المصرية العامة للمساحة', region: 'مصر والشام وشمال إفريقيا' },
    { id: 5, name: 'جامعة العلوم الإسلامية (كراتشي)', region: 'باكستان والهند وبنغلاديش' },
    { id: 8, name: 'وزارة الأوقاف والشؤون الإسلامية', region: 'دولة الكويت' },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
    isOpen,
    onClose,
    settings,
    setSettings,
    profile,
    setProfile,
}) => {
    useBodyScrollLock(isOpen);
    const [step, setStep] = useState<number>(1);
    const [isLocating, setIsLocating] = useState(false);
    const [locationSuccess, setLocationSuccess] = useState(false);

    if (!isOpen) return null;

    const totalSteps = 6;
    const isEnglish = settings.language === 'en';

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfile(prev => ({
                    ...prev,
                    profileImage: reader.result as string,
                }));
                triggerHaptic('selection');
            };
            reader.readAsDataURL(file);
        }
    };

    const handleDetectLocation = () => {
        setIsLocating(true);
        triggerHaptic('impact');
        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const lat = pos.coords.latitude;
                    const lng = pos.coords.longitude;
                    setProfile(prev => ({
                        ...prev,
                        city: 'الموقع الحالي (GPS)',
                        location: { lat, lng }
                    }));
                    try {
                        localStorage.setItem('ajar_selected_city', JSON.stringify({
                            name: 'الموقع الحالي (GPS)',
                            country: 'موقعك الدقيق',
                            lat,
                            lng
                        }));
                    } catch {}
                    setIsLocating(false);
                    setLocationSuccess(true);
                    triggerHaptic('success');
                },
                (err) => {
                    console.warn('Geolocation fallback', err);
                    setIsLocating(false);
                    setProfile(prev => ({ ...prev, city: 'مكة المكرمة', location: { lat: 21.4225, lng: 39.8262 } }));
                    setLocationSuccess(true);
                },
                { timeout: 8000, enableHighAccuracy: true }
            );
        } else {
            setIsLocating(false);
            setProfile(prev => ({ ...prev, city: 'مكة المكرمة', location: { lat: 21.4225, lng: 39.8262 } }));
            setLocationSuccess(true);
        }
    };

    const handleSelectCity = (city: typeof POPULAR_CITIES[0]) => {
        triggerHaptic('selection');
        setProfile(prev => ({
            ...prev,
            city: city.name,
            location: { lat: city.lat, lng: city.lng }
        }));
        try {
            localStorage.setItem('ajar_selected_city', JSON.stringify({
                name: city.name,
                country: city.country,
                lat: city.lat,
                lng: city.lng
            }));
        } catch {}
    };

    const handleFinish = () => {
        // Enforce valid AppStyle (main)
        setSettings(prev => ({
            ...prev,
            hasCompletedOnboarding: true,
            appStyle: 'main'
        }));
        triggerHaptic('heavy');
        
        // Launch celebratory confetti
        try {
            confetti({
                particleCount: 95,
                spread: 75,
                origin: { y: 0.6 },
                colors: ['#0b57d0', '#059669', '#f59e0b', '#10b981', '#38bdf8', '#d4af37']
            });
        } catch {}

        onClose();
    };

    const STEP_NAMES = [
        { num: 1, titleAr: 'الملف والترحيب', titleEn: 'Profile', icon: User },
        { num: 2, titleAr: 'السمة والمظهر', titleEn: 'Themes', icon: Palette },
        { num: 3, titleAr: 'الخط والمصحف', titleEn: 'Fonts', icon: Type },
        { num: 4, titleAr: 'الموقع والصلاة', titleEn: 'Location', icon: CompassIcon },
        { num: 5, titleAr: 'التنبيهات والأهداف', titleEn: 'Alerts', icon: Bell },
        { num: 6, titleAr: 'البدء والمراجعة', titleEn: 'Launch', icon: Sparkles },
    ];

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[9999] bg-[#f8fafd] dark:bg-[#111215] text-[#1f1f1f] dark:text-[#e3e3e3] flex flex-col items-center justify-between p-3 sm:p-5 overflow-y-auto font-sans select-none custom-scroll"
                dir={isEnglish ? 'ltr' : 'rtl'}
            >
                {/* 🌟 Top Navigation Bar */}
                <header className="relative z-10 w-full max-w-xl flex items-center justify-between pt-1 pb-2 shrink-0 border-b border-slate-200/60 dark:border-white/[0.06]">
                    <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#0b57d0] via-[#059669] to-[#f59e0b] text-white flex items-center justify-center font-black text-lg shadow-sm">
                            آ
                        </div>
                        <div>
                            <div className="flex items-center gap-1.5">
                                <h2 className="text-sm sm:text-base font-black text-[#1f1f1f] dark:text-white leading-none">
                                    {isEnglish ? 'Ajar • Setup Wizard' : 'تطبيق آجر | الواحة الإيمانية'}
                                </h2>
                                <span className="text-[10px] font-black px-2 py-0.2 rounded-full bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                                    {isEnglish ? 'Main Theme ✨' : 'الثيم الرئيسي ✨'}
                                </span>
                            </div>
                            <p className="text-[11px] text-[#747775] dark:text-[#8e918f] font-medium mt-0.5">
                                {isEnglish ? 'Personalize your Islamic companion' : 'تخصيص الملف الشخصي، الثيم، الخطوط، والموقع'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-black text-[#0b57d0] dark:text-[#a8c7fa] bg-[#d3e3fd]/60 dark:bg-[#004a77]/40 px-3 py-1 rounded-full border border-[#0b57d0]/20 dark:border-[#a8c7fa]/20">
                            {step} / {totalSteps}
                        </span>
                        {step < totalSteps && (
                            <button
                                type="button"
                                onClick={handleFinish}
                                className="text-xs font-bold text-[#747775] hover:text-[#1f1f1f] dark:text-[#8e918f] dark:hover:text-white transition-colors px-2.5 py-1 rounded-full hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                            >
                                {isEnglish ? 'Skip' : 'تخطي'}
                            </button>
                        )}
                    </div>
                </header>

                {/* 🌟 Interactive Step Pill Indicator */}
                <div className="relative z-10 w-full max-w-xl my-2 shrink-0">
                    <div className="flex items-center justify-between gap-1 overflow-x-auto no-scrollbar py-1">
                        {STEP_NAMES.map((s) => {
                            const isCurrent = step === s.num;
                            const isPassed = step > s.num;
                            const StepIcon = s.icon;
                            return (
                                <button
                                    key={s.num}
                                    type="button"
                                    onClick={() => {
                                        triggerHaptic('selection');
                                        setStep(s.num);
                                    }}
                                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                                        isCurrent
                                            ? 'bg-[#0b57d0] text-white shadow-xs scale-102'
                                            : isPassed
                                            ? 'bg-[#d3e3fd]/60 dark:bg-[#004a77]/30 text-[#0b57d0] dark:text-[#a8c7fa]'
                                            : 'bg-slate-100 dark:bg-white/[0.04] text-[#747775] dark:text-[#8e918f]'
                                    }`}
                                >
                                    <StepIcon className="w-3.5 h-3.5" />
                                    <span>{isEnglish ? s.titleEn : s.titleAr}</span>
                                    {isPassed && <Check className="w-3 h-3 stroke-[3]" />}
                                </button>
                            );
                        })}
                    </div>
                    {/* Linear Progress Bar */}
                    <div className="w-full h-1 bg-slate-200/80 dark:bg-white/10 rounded-full overflow-hidden mt-1.5">
                        <motion.div 
                            className="h-full bg-gradient-to-r from-[#0b57d0] via-[#059669] to-[#f59e0b] rounded-full"
                            animate={{ width: `${(step / totalSteps) * 100}%` }}
                            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                        />
                    </div>
                </div>

                {/* 🌟 Main Body Surface */}
                <div className="relative z-10 w-full max-w-xl my-auto py-2 flex-1 flex flex-col justify-center">
                    <AnimatePresence mode="wait">
                        {/* ================= STEP 1: Profile & Identity ================= */}
                        {step === 1 && (
                            <motion.div
                                key="step-1"
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -16 }}
                                transition={M3_SPRINGS.expressiveSpatial}
                                className="space-y-3.5"
                            >
                                <div className="p-4 sm:p-5 rounded-[28px] bg-white dark:bg-[#1a1b20] border border-slate-200/80 dark:border-white/[0.08] shadow-sm space-y-4 text-start">
                                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/[0.06] pb-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-9 h-9 rounded-2xl bg-[#0b57d0]/10 dark:bg-[#a8c7fa]/15 text-[#0b57d0] dark:text-[#a8c7fa] flex items-center justify-center font-bold">
                                                <User className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm sm:text-base font-bold text-[#1f1f1f] dark:text-white">
                                                    {isEnglish ? 'Profile & Spiritual Identity' : 'الملف الشخصي والترحيب'}
                                                </h3>
                                                <p className="text-xs text-[#747775] dark:text-[#8e918f]">
                                                    {isEnglish ? 'Set your display name and spiritual avatar' : 'خصص اسمك وشعارك لتلقي التحيات والورد المخصص'}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                                            1 / 6
                                        </span>
                                    </div>

                                    {/* Avatar Selector with Live Preview */}
                                    <div className="flex flex-col items-center justify-center gap-2.5 pt-1">
                                        <div className="relative">
                                            <div className="w-20 h-20 rounded-[24px] bg-[#f0f4f9] dark:bg-[#282a32] border-2 border-[#0b57d0]/40 p-1 shadow-md overflow-hidden flex items-center justify-center">
                                                {profile.profileImage ? (
                                                    <img 
                                                        src={profile.profileImage} 
                                                        alt="Profile" 
                                                        className="w-full h-full object-cover rounded-[20px]" 
                                                    />
                                                ) : (
                                                    <div className="w-full h-full rounded-[20px] bg-gradient-to-tr from-[#0b57d0] via-[#059669] to-[#38bdf8] flex items-center justify-center text-white font-black text-2xl shadow-inner">
                                                        {profile.name ? profile.name.charAt(0) : 'آ'}
                                                    </div>
                                                )}
                                            </div>
                                            <label 
                                                htmlFor="onboarding-avatar-file"
                                                className="absolute -bottom-1 -right-1 bg-[#0b57d0] hover:bg-[#0842a0] text-white p-2 rounded-xl cursor-pointer shadow-md border-2 border-white dark:border-[#1a1b20] transition-transform active:scale-90"
                                                title={isEnglish ? 'Upload Photo' : 'رفع صورة خاصة'}
                                            >
                                                <Camera className="w-3.5 h-3.5" />
                                            </label>
                                            <input 
                                                id="onboarding-avatar-file" 
                                                type="file" 
                                                accept="image/*" 
                                                onChange={handleAvatarUpload} 
                                                className="hidden" 
                                            />
                                        </div>

                                        {/* Preset Avatars Library */}
                                        <div className="flex items-center justify-center gap-2 flex-wrap pt-1">
                                            {DEFAULT_AVATARS.map((av, idx) => (
                                                <button
                                                    key={`av-${idx}`}
                                                    type="button"
                                                    onClick={() => {
                                                        triggerHaptic('selection');
                                                        setProfile(prev => ({ ...prev, profileImage: av.url }));
                                                    }}
                                                    title={av.label}
                                                    className={`w-9 h-9 rounded-xl border overflow-hidden transition-all cursor-pointer active:scale-95 ${
                                                        profile.profileImage === av.url 
                                                            ? 'border-[#0b57d0] ring-2 ring-[#0b57d0]/50 scale-105 shadow-xs' 
                                                            : 'border-slate-200 dark:border-white/10 opacity-70 hover:opacity-100'
                                                    }`}
                                                >
                                                    <img src={av.url} alt={av.label} className="w-full h-full object-cover" />
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Name Input Field */}
                                    <div className="space-y-1.5 pt-1">
                                        <label className="text-xs font-bold text-[#444746] dark:text-[#c4c7c5] block">
                                            {isEnglish ? 'Your Name (Displayed on Home & Salutations):' : 'الاسم الكريم للظهور في الصفحة والتحيات:'}
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={profile.name || ''}
                                                onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                                                placeholder={isEnglish ? 'e.g. Abdullah' : 'أدخل اسمك الكريم (مثال: عبد الله)'}
                                                className="w-full bg-[#f0f4f9] dark:bg-[#131418] border border-slate-200/80 dark:border-white/[0.08] rounded-2xl px-4 py-3 text-xs sm:text-sm text-[#1f1f1f] dark:text-white placeholder-[#747775] font-bold focus:outline-none focus:border-[#0b57d0] focus:ring-2 focus:ring-[#0b57d0]/20 transition-all"
                                            />
                                            <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#747775] pointer-events-none" />
                                        </div>
                                    </div>

                                    {/* Motto Preset Selection */}
                                    <div className="space-y-1.5 pt-1">
                                        <label className="text-xs font-bold text-[#444746] dark:text-[#c4c7c5] block">
                                            {isEnglish ? 'Spiritual Motto / Daily Intention:' : 'الشعار أو الورد الإيماني المفضل:'}
                                        </label>
                                        <input
                                            type="text"
                                            value={profile.bio || ''}
                                            onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                                            placeholder="اكتب دعاءك أو اختر من المقترحات أدناه"
                                            className="w-full bg-[#f0f4f9] dark:bg-[#131418] border border-slate-200/80 dark:border-white/[0.08] rounded-2xl px-4 py-2.5 text-xs text-[#1f1f1f] dark:text-white placeholder-[#747775] font-medium focus:outline-none focus:border-[#0b57d0]"
                                        />
                                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
                                            {PRESET_MOTTOS.map((motto, i) => (
                                                <button
                                                    key={i}
                                                    type="button"
                                                    onClick={() => {
                                                        triggerHaptic('light');
                                                        setProfile(prev => ({ ...prev, bio: motto }));
                                                    }}
                                                    className="px-2.5 py-1 rounded-full text-[10.5px] font-medium bg-[#f0f4f9] dark:bg-[#22242c] hover:bg-[#e4ecf7] dark:hover:bg-[#2c2f38] text-[#444746] dark:text-[#c4c7c5] border border-slate-200/60 dark:border-white/[0.06] whitespace-nowrap cursor-pointer transition-all active:scale-95"
                                                >
                                                    {motto}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* ================= STEP 2: Theme Style & Aesthetics ================= */}
                        {step === 2 && (
                            <motion.div
                                key="step-2"
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -16 }}
                                transition={M3_SPRINGS.expressiveSpatial}
                                className="space-y-3.5"
                            >
                                <div className="p-4 sm:p-5 rounded-[28px] bg-white dark:bg-[#1a1b20] border border-slate-200/80 dark:border-white/[0.08] shadow-sm space-y-4 text-start">
                                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/[0.06] pb-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-9 h-9 rounded-2xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                                                <Palette className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm sm:text-base font-bold text-[#1f1f1f] dark:text-white">
                                                    {isEnglish ? 'Theme Style & Visual Atmosphere' : 'السمة والمظهر العام للتطبيق'}
                                                </h3>
                                                <p className="text-xs text-[#747775] dark:text-[#8e918f]">
                                                    {isEnglish ? 'Choose your signature theme: M3, Royal Rawdah Emerald or Andalusian' : 'اختر السمة المعتمدة: ماتيريال 3 أو الروضة الشريفة أو النور الأندلسي'}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                                            2 / 6
                                        </span>
                                    </div>

                                    {/* Core Theme Card: Main Theme */}
                                    <div className="space-y-2.5">
                                        <div
                                            onClick={() => {
                                                triggerHaptic('selection');
                                                setSettings(prev => ({ ...prev, appStyle: 'main' }));
                                            }}
                                            className="p-3.5 rounded-2xl border text-start transition-all cursor-pointer flex items-center justify-between shadow-2xs border-blue-500 bg-blue-500/15 dark:bg-blue-500/20 text-[#1f1f1f] dark:text-blue-100 ring-1 ring-blue-400/50 shadow-md"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl p-2 rounded-xl bg-white dark:bg-white/10 shadow-2xs">
                                                    ✨
                                                </span>
                                                <div>
                                                    <div className="flex items-center gap-1.5">
                                                        <h4 className="text-xs sm:text-sm font-bold text-[#1f1f1f] dark:text-white">
                                                            {isEnglish ? 'Main Theme' : 'الثيم الرئيسي'}
                                                        </h4>
                                                        <span className="text-[9.5px] font-black px-2 py-0.2 rounded-full bg-blue-600 text-white shadow-2xs">
                                                            {isEnglish ? 'Standard' : 'الافتراضي ✨'}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-[#747775] dark:text-[#8e918f] mt-0.5">
                                                        {isEnglish
                                                            ? 'Clean, balanced modern application aesthetic with tactile cards'
                                                            : 'المظهر الأصلي المتوازن والواضح للتطبيق ببطاقات صلبة وألوان متناسقة'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 border-blue-600 bg-blue-600 text-white">
                                                <Check className="w-3 h-3 stroke-[3]" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Lighting Mode Row (Light / Dark / Auto) */}
                                    <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] space-y-2">
                                        <label className="text-xs font-bold text-[#444746] dark:text-[#c4c7c5] block">
                                            {isEnglish ? 'Lighting Mode:' : 'السمة والوضع اللوني للمظهر:'}
                                        </label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {[
                                                { id: 'light', labelAr: 'نهاري فاتح', labelEn: 'Light', icon: Sun },
                                                { id: 'dark', labelAr: 'ليلي داكن', labelEn: 'Dark', icon: Moon },
                                                { id: 'auto', labelAr: 'تلقائي (النظام)', labelEn: 'Auto', icon: Smartphone },
                                            ].map((mode) => {
                                                const isActive = (settings.appearanceMode || 'auto') === mode.id;
                                                const Icon = mode.icon;
                                                return (
                                                    <button
                                                        key={mode.id}
                                                        type="button"
                                                        onClick={() => {
                                                            triggerHaptic('selection');
                                                            setSettings(prev => ({ ...prev, appearanceMode: mode.id as any }));
                                                        }}
                                                        className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                                                            isActive
                                                                ? 'bg-[#0b57d0] text-white border-[#0b57d0] shadow-sm font-bold'
                                                                : 'bg-[#f0f4f9] dark:bg-[#131418] text-[#444746] dark:text-[#c4c7c5] border-slate-200/80 dark:border-white/[0.06]'
                                                        }`}
                                                    >
                                                        <Icon className="w-4 h-4" />
                                                        <span className="text-[11px]">{isEnglish ? mode.labelEn : mode.labelAr}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Primary Accent Color Palette Picker */}
                                    <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] space-y-2">
                                        <label className="text-xs font-bold text-[#444746] dark:text-[#c4c7c5] block">
                                            {isEnglish ? 'Primary Accent Color:' : 'لون التطبيق والتمييز الرئيسي:'}
                                        </label>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            {ACCENT_COLORS.map((c) => {
                                                const isSel = (settings.primaryColor || '#0b57d0') === c.id;
                                                return (
                                                    <button
                                                        key={c.id}
                                                        type="button"
                                                        onClick={() => {
                                                            triggerHaptic('selection');
                                                            setSettings(prev => ({ ...prev, primaryColor: c.id }));
                                                        }}
                                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer active:scale-95 ${
                                                            isSel
                                                                ? 'border-black dark:border-white ring-2 ring-blue-500/40 shadow-xs'
                                                                : 'border-slate-200 dark:border-white/10 opacity-80'
                                                        }`}
                                                    >
                                                        <span className={`w-3.5 h-3.5 rounded-full ${c.bg} shrink-0`} />
                                                        <span>{c.nameAr}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Pure Black OLED Switch */}
                                    <div className="flex items-center justify-between p-3 rounded-2xl bg-[#f0f4f9] dark:bg-[#131418] border border-slate-200/60 dark:border-white/[0.06]">
                                        <div className="flex items-center gap-2">
                                            <Eye className="w-4 h-4 text-[#0b57d0] dark:text-[#a8c7fa]" />
                                            <div>
                                                <span className="text-xs font-bold text-[#1f1f1f] dark:text-white block">
                                                    {isEnglish ? 'Pure Black OLED Mode' : 'وضع السواد الفائق المطفي (OLED)'}
                                                </span>
                                                <span className="text-[10px] text-[#747775] dark:text-[#8e918f]">
                                                    {isEnglish ? 'Deep pitch black for OLED screens' : 'توفير طاقة شاشات الأوليد بسواد نقي 100%'}
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                triggerHaptic('selection');
                                                setSettings(prev => ({ ...prev, oledMode: !prev.oledMode }));
                                            }}
                                            className={`w-11 h-6 rounded-full transition-colors relative border cursor-pointer ${
                                                settings.oledMode 
                                                    ? 'bg-[#0b57d0] border-[#0b57d0]' 
                                                    : 'bg-slate-300 dark:bg-zinc-700 border-slate-400 dark:border-zinc-600'
                                            }`}
                                        >
                                            <span 
                                                className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white transition-all shadow-sm ${
                                                    settings.oledMode ? 'right-5.5' : 'right-0.5'
                                                }`} 
                                            />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* ================= STEP 3: Typography & Fonts ================= */}
                        {step === 3 && (
                            <motion.div
                                key="step-3"
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -16 }}
                                transition={M3_SPRINGS.expressiveSpatial}
                                className="space-y-3.5"
                            >
                                <div className="p-4 sm:p-5 rounded-[28px] bg-white dark:bg-[#1a1b20] border border-slate-200/80 dark:border-white/[0.08] shadow-sm space-y-4 text-start">
                                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/[0.06] pb-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-9 h-9 rounded-2xl bg-teal-500/10 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold">
                                                <Type className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm sm:text-base font-bold text-[#1f1f1f] dark:text-white">
                                                    {isEnglish ? 'Typography & Quranic Reading' : 'الخطوط وتجربة قراءة المصحف'}
                                                </h3>
                                                <p className="text-xs text-[#747775] dark:text-[#8e918f]">
                                                    {isEnglish ? 'Select Quran font and general UI typography' : 'اختر خط المصحف المريح لعينك والخط العام لواجهات التطبيق'}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                                            3 / 6
                                        </span>
                                    </div>

                                    {/* Live Quranic Verse Preview Card */}
                                    <div className="p-4 rounded-2xl bg-[#f0f4f9] dark:bg-[#131418] border border-slate-200/80 dark:border-white/[0.06] text-center space-y-2">
                                        <span className="text-[10px] font-bold text-[#0b57d0] dark:text-[#a8c7fa] bg-[#c2e7ff]/60 dark:bg-[#004a77]/40 px-2.5 py-0.5 rounded-full">
                                            {isEnglish ? 'Live Verse Preview' : 'معاينة حية لخط القراءة وحجم النص'}
                                        </span>
                                        <p 
                                            className="text-[#1f1f1f] dark:text-white leading-relaxed font-bold transition-all pt-1"
                                            style={{ 
                                                fontFamily: settings.fontFamily || 'Amiri', 
                                                fontSize: `${settings.fontSize || 24}px` 
                                            }}
                                        >
                                            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                                            <br />
                                            <span className="text-[#059669] dark:text-emerald-400 text-[0.88em] font-normal">
                                                ﴿إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوَقُوتًا﴾
                                            </span>
                                        </p>
                                    </div>

                                    {/* Quran Fonts Grid */}
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-[#444746] dark:text-[#c4c7c5] block">
                                            {isEnglish ? 'Quran Reading Font:' : 'خط قراءة آيات القرآن الكريم:'}
                                        </label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {QURAN_FONTS.map((f) => {
                                                const isActive = (settings.fontFamily || 'Amiri') === f.id;
                                                return (
                                                    <button
                                                        key={f.id}
                                                        type="button"
                                                        onClick={() => {
                                                            triggerHaptic('selection');
                                                            setSettings(prev => ({ ...prev, fontFamily: f.id }));
                                                        }}
                                                        className={`p-2.5 rounded-xl border text-start transition-all cursor-pointer active:scale-95 ${
                                                            isActive
                                                                ? 'border-[#0b57d0] bg-[#e8f0fe] dark:bg-[#004a77]/30 text-[#041e49] dark:text-white shadow-2xs'
                                                                : 'border-slate-200 dark:border-white/[0.06] bg-[#f8fafd] dark:bg-[#131418] text-[#444746] dark:text-[#c4c7c5]'
                                                        }`}
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xs font-bold truncate">{f.name}</span>
                                                            {isActive && <Check className="w-3.5 h-3.5 text-[#0b57d0] dark:text-[#a8c7fa]" />}
                                                        </div>
                                                        <span className="text-[10px] text-[#747775] line-clamp-1 mt-0.5">{f.desc}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* App UI Font Selector */}
                                    <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-white/[0.06]">
                                        <label className="text-xs font-bold text-[#444746] dark:text-[#c4c7c5] block">
                                            {isEnglish ? 'Global App Interface Font:' : 'الخط العام لواجهات التطبيق والأقسام:'}
                                        </label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {APP_FONTS.map((af) => {
                                                const isActive = (settings.appFontFamily || 'Thmanyah') === af.id;
                                                return (
                                                    <button
                                                        key={af.id}
                                                        type="button"
                                                        onClick={() => {
                                                            triggerHaptic('selection');
                                                            setSettings(prev => ({ ...prev, appFontFamily: af.id }));
                                                        }}
                                                        className={`p-2 rounded-xl border text-start transition-all cursor-pointer ${
                                                            isActive
                                                                ? 'border-[#059669] bg-[#e6f4ea] dark:bg-[#00522b]/30 text-[#00210e] dark:text-emerald-200 font-bold'
                                                                : 'border-slate-200 dark:border-white/[0.06] bg-[#f8fafd] dark:bg-[#131418] text-[#444746] dark:text-[#c4c7c5]'
                                                        }`}
                                                    >
                                                        <div className="flex items-center justify-between text-xs">
                                                            <span className="truncate">{af.name}</span>
                                                            {isActive && <Check className="w-3 h-3 text-[#059669] dark:text-emerald-400" />}
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Font Size Selector */}
                                    <div className="pt-1 border-t border-slate-100 dark:border-white/[0.06] space-y-2">
                                        <div className="flex items-center justify-between text-xs font-bold text-[#444746] dark:text-[#c4c7c5]">
                                            <span>{isEnglish ? 'Quran Reading Font Size:' : 'حجم خط المصحف الشريف:'}</span>
                                            <span className="font-mono text-[#0b57d0] dark:text-[#a8c7fa] bg-[#d3e3fd]/60 dark:bg-[#004a77]/40 px-2 py-0.5 rounded-full">
                                                {settings.fontSize || 24}px
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-4 gap-2">
                                            {[
                                                { label: 'صغير', size: 20 },
                                                { label: 'متوسط', size: 24 },
                                                { label: 'كبير', size: 28 },
                                                { label: 'عريض', size: 32 },
                                            ].map((fs) => {
                                                const isActive = (settings.fontSize || 24) === fs.size;
                                                return (
                                                    <button
                                                        key={fs.size}
                                                        type="button"
                                                        onClick={() => {
                                                            triggerHaptic('selection');
                                                            setSettings(prev => ({ ...prev, fontSize: fs.size }));
                                                        }}
                                                        className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
                                                            isActive 
                                                                ? 'bg-[#0b57d0] text-white border-[#0b57d0] shadow-xs' 
                                                                : 'bg-[#f0f4f9] dark:bg-[#131418] text-[#444746] dark:text-[#c4c7c5] border-slate-200/80 dark:border-white/[0.06]'
                                                        }`}
                                                    >
                                                        {fs.label}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* ================= STEP 4: Location & Prayer Settings ================= */}
                        {step === 4 && (
                            <motion.div
                                key="step-4"
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -16 }}
                                transition={M3_SPRINGS.expressiveSpatial}
                                className="space-y-3.5"
                            >
                                <div className="p-4 sm:p-5 rounded-[28px] bg-white dark:bg-[#1a1b20] border border-slate-200/80 dark:border-white/[0.08] shadow-sm space-y-4 text-start">
                                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/[0.06] pb-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-9 h-9 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                                                <CompassIcon className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm sm:text-base font-bold text-[#1f1f1f] dark:text-white">
                                                    {isEnglish ? 'Location & Prayer Times Calculation' : 'الموقع الجغرافي وحساب مواقيت الصلاة'}
                                                </h3>
                                                <p className="text-xs text-[#747775] dark:text-[#8e918f]">
                                                    {isEnglish ? 'Accurate Adhan calculation and nearest mosque discovery' : 'لتحديد أوقات الصلاة بدقة فائقة وعرض المساجد المحيطة بك'}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                                            4 / 6
                                        </span>
                                    </div>

                                    {/* Auto Detect GPS Button */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between text-xs font-bold">
                                            <span className="text-[#747775] dark:text-[#8e918f]">
                                                {isEnglish ? 'Selected Location:' : 'المدينة الحالية المعتمدة:'}
                                            </span>
                                            <span className="text-[#0b57d0] dark:text-[#a8c7fa] bg-[#c2e7ff]/50 dark:bg-[#004a77]/30 px-2.5 py-0.5 rounded-full font-bold">
                                                📍 {profile.city || 'مكة المكرمة'}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={handleDetectLocation}
                                            disabled={isLocating}
                                            className="w-full py-3 px-4 rounded-2xl bg-[#e8f0fe] hover:bg-[#d2e3fc] dark:bg-[#004a77]/30 dark:hover:bg-[#004a77]/50 border border-[#0b57d0]/30 text-[#0b57d0] dark:text-[#a8c7fa] font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer disabled:opacity-50 shadow-2xs"
                                        >
                                            {isLocating ? (
                                                <>
                                                    <RefreshCw className="w-4 h-4 animate-spin" />
                                                    <span>{isEnglish ? 'Detecting high accuracy GPS...' : 'جاري تحديد إحداثياتك بدقة عالية عبر الـ GPS...'}</span>
                                                </>
                                            ) : locationSuccess ? (
                                                <>
                                                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                                    <span>{isEnglish ? 'GPS Location Connected Successfully!' : 'تم تحديد موقعك الجغرافي بنجاح!'}</span>
                                                </>
                                            ) : (
                                                <>
                                                    <MapPin className="w-4 h-4" />
                                                    <span>{isEnglish ? 'Auto-Detect My GPS Location' : 'تحديد موقعي الجغرافي تلقائياً عبر الأقمار (GPS)'}</span>
                                                </>
                                            )}
                                        </button>
                                    </div>

                                    {/* Popular Cities Chips */}
                                    <div className="space-y-1.5 pt-1">
                                        <label className="text-xs font-bold text-[#444746] dark:text-[#c4c7c5] block">
                                            {isEnglish ? 'Or Pick a Popular City:' : 'أو اختر مدينة من المدن الإسلامية الكبرى:'}
                                        </label>
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            {POPULAR_CITIES.map((c) => {
                                                const isSel = profile.city === c.name;
                                                return (
                                                    <button
                                                        key={c.name}
                                                        type="button"
                                                        onClick={() => handleSelectCity(c)}
                                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
                                                            isSel
                                                                ? 'bg-[#0b57d0] text-white border-[#0b57d0] shadow-xs'
                                                                : 'bg-[#f0f4f9] dark:bg-[#131418] text-[#444746] dark:text-[#c4c7c5] border-slate-200/80 dark:border-white/[0.06] hover:bg-slate-100'
                                                        }`}
                                                    >
                                                        {c.name}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Calculation Method Selection */}
                                    <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-white/[0.06]">
                                        <label className="text-xs font-bold text-[#444746] dark:text-[#c4c7c5] block">
                                            {isEnglish ? 'Prayer Times Calculation Method:' : 'طريقة حساب مواقيت الصلاة والفجر والعشاء:'}
                                        </label>
                                        <div className="space-y-1.5 max-h-36 overflow-y-auto custom-scroll pr-1">
                                            {PRAYER_METHODS.map((pm) => {
                                                const isActive = (settings.prayerMethod || 4) === pm.id;
                                                return (
                                                    <button
                                                        key={pm.id}
                                                        type="button"
                                                        onClick={() => {
                                                            triggerHaptic('selection');
                                                            setSettings(prev => ({ ...prev, prayerMethod: pm.id }));
                                                        }}
                                                        className={`w-full p-2.5 rounded-xl border text-start transition-all cursor-pointer flex items-center justify-between ${
                                                            isActive
                                                                ? 'bg-[#e8f0fe] dark:bg-[#004a77]/30 border-[#0b57d0] text-[#041e49] dark:text-white'
                                                                : 'bg-[#f0f4f9] dark:bg-[#131418] border-slate-200/60 dark:border-white/[0.06] text-[#444746] dark:text-[#c4c7c5]'
                                                        }`}
                                                    >
                                                        <div>
                                                            <div className="text-xs font-bold leading-tight">{pm.name}</div>
                                                            <div className="text-[10px] text-[#747775] dark:text-[#8e918f] mt-0.5">{pm.region}</div>
                                                        </div>
                                                        {isActive && <Check className="w-4 h-4 text-[#0b57d0] dark:text-[#a8c7fa] shrink-0" />}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* ================= STEP 5: Adhan Notifications & Spiritual Goals ================= */}
                        {step === 5 && (
                            <motion.div
                                key="step-5"
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -16 }}
                                transition={M3_SPRINGS.expressiveSpatial}
                                className="space-y-3.5"
                            >
                                <div className="p-4 sm:p-5 rounded-[28px] bg-white dark:bg-[#1a1b20] border border-slate-200/80 dark:border-white/[0.08] shadow-sm space-y-4 text-start">
                                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/[0.06] pb-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-9 h-9 rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                                                <Bell className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm sm:text-base font-bold text-[#1f1f1f] dark:text-white">
                                                    {isEnglish ? 'Alerts & Spiritual Daily Goals' : 'تنبيهات الأذان والأهداف الإيمانية'}
                                                </h3>
                                                <p className="text-xs text-[#747775] dark:text-[#8e918f]">
                                                    {isEnglish ? 'Configure prayer alerts and daily Dhikr & Quran targets' : 'تفعيل إشعارات دخول الصلوات وتحديد وردك اليومي من الذكر والقرآن'}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                                            5 / 6
                                        </span>
                                    </div>

                                    {/* Daily Quran Goal Selector */}
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-[#444746] dark:text-[#c4c7c5] flex items-center justify-between">
                                            <span>{isEnglish ? 'Daily Quran Reading Goal:' : 'الورد اليومي لقراءة القرآن الكريم:'}</span>
                                            <span className="text-[#059669] dark:text-emerald-400 font-bold">
                                                {settings.dailyQuranGoal || 5} صفحات يومياً
                                            </span>
                                        </label>
                                        <div className="grid grid-cols-4 gap-2">
                                            {[
                                                { label: 'صفحة واحدة', val: 1 },
                                                { label: 'صفحتين', val: 2 },
                                                { label: '٥ صفحات', val: 5 },
                                                { label: 'نصف جزء', val: 10 },
                                            ].map((g) => {
                                                const isSel = (settings.dailyQuranGoal || 5) === g.val;
                                                return (
                                                    <button
                                                        key={g.val}
                                                        type="button"
                                                        onClick={() => {
                                                            triggerHaptic('selection');
                                                            setSettings(prev => ({ ...prev, dailyQuranGoal: g.val }));
                                                        }}
                                                        className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
                                                            isSel
                                                                ? 'bg-[#059669] text-white border-[#059669] shadow-xs'
                                                                : 'bg-[#f0f4f9] dark:bg-[#131418] text-[#444746] dark:text-[#c4c7c5] border-slate-200/80 dark:border-white/[0.06]'
                                                        }`}
                                                    >
                                                        {g.label}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Daily Dhikr Goal Selector */}
                                    <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-white/[0.06]">
                                        <label className="text-xs font-bold text-[#444746] dark:text-[#c4c7c5] flex items-center justify-between">
                                            <span>{isEnglish ? 'Daily Dhikr & Praises Goal:' : 'هدف التسبيح والاستغفار اليومي:'}</span>
                                            <span className="text-[#0b57d0] dark:text-[#a8c7fa] font-bold">
                                                {toArabicNumerals(settings.dailyDhikrGoal || 100)} تسبيحة
                                            </span>
                                        </label>
                                        <div className="grid grid-cols-4 gap-2">
                                            {[
                                                { label: '١٠٠', val: 100 },
                                                { label: '٣٠٠', val: 300 },
                                                { label: '٥٠٠', val: 500 },
                                                { label: '١٠٠٠', val: 1000 },
                                            ].map((dg) => {
                                                const isSel = (settings.dailyDhikrGoal || 100) === dg.val;
                                                return (
                                                    <button
                                                        key={dg.val}
                                                        type="button"
                                                        onClick={() => {
                                                            triggerHaptic('selection');
                                                            setSettings(prev => ({ ...prev, dailyDhikrGoal: dg.val }));
                                                        }}
                                                        className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
                                                            isSel
                                                                ? 'bg-[#0b57d0] text-white border-[#0b57d0] shadow-xs'
                                                                : 'bg-[#f0f4f9] dark:bg-[#131418] text-[#444746] dark:text-[#c4c7c5] border-slate-200/80 dark:border-white/[0.06]'
                                                        }`}
                                                    >
                                                        {dg.label}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Notifications Toggle */}
                                    <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f0f4f9] dark:bg-[#131418] border border-slate-200/80 dark:border-white/[0.06] mt-2">
                                        <div className="flex items-center gap-2.5">
                                            <Bell className="w-4.5 h-4.5 text-[#0b57d0] dark:text-[#a8c7fa]" />
                                            <div>
                                                <span className="text-xs font-bold text-[#1f1f1f] dark:text-white block">
                                                    {isEnglish ? 'Prayer Time Alerts & Adhan' : 'تنبيهات دخول أوقات الصلوات الخمس'}
                                                </span>
                                                <span className="text-[10.5px] text-[#747775] dark:text-[#8e918f]">
                                                    {isEnglish ? 'Receive notification at every prayer time' : 'إشعار تذكيري فوري عند دخول كل فريضة'}
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                triggerHaptic('selection');
                                                setSettings(prev => ({ ...prev, notificationsEnabled: !prev.notificationsEnabled }));
                                            }}
                                            className={`w-11 h-6 rounded-full transition-colors relative border cursor-pointer ${
                                                settings.notificationsEnabled !== false
                                                    ? 'bg-[#0b57d0] border-[#0b57d0]'
                                                    : 'bg-slate-300 dark:bg-zinc-700 border-slate-400 dark:border-zinc-600'
                                            }`}
                                        >
                                            <span 
                                                className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white transition-all shadow-sm ${
                                                    settings.notificationsEnabled !== false ? 'right-5.5' : 'right-0.5'
                                                }`} 
                                            />
                                        </button>
                                    </div>

                                    {/* Vibration / Haptics Toggle */}
                                    <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f0f4f9] dark:bg-[#131418] border border-slate-200/80 dark:border-white/[0.06]">
                                        <div className="flex items-center gap-2.5">
                                            <Vibrate className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400" />
                                            <div>
                                                <span className="text-xs font-bold text-[#1f1f1f] dark:text-white block">
                                                    {isEnglish ? 'Tactile Haptic Feedback' : 'الاهتزاز والاستجابة اللمسية (Haptics)'}
                                                </span>
                                                <span className="text-[10.5px] text-[#747775] dark:text-[#8e918f]">
                                                    {isEnglish ? 'Vibrate on tasbih beads & tab switching' : 'نبضات لمسية عند التسبيح والتنقل بين الصفحات'}
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                triggerHaptic('impact');
                                                setSettings(prev => ({ ...prev, vibration: !prev.vibration }));
                                            }}
                                            className={`w-11 h-6 rounded-full transition-colors relative border cursor-pointer ${
                                                settings.vibration !== false
                                                    ? 'bg-[#059669] border-[#059669]'
                                                    : 'bg-slate-300 dark:bg-zinc-700 border-slate-400 dark:border-zinc-600'
                                            }`}
                                        >
                                            <span 
                                                className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white transition-all shadow-sm ${
                                                    settings.vibration !== false ? 'right-5.5' : 'right-0.5'
                                                }`} 
                                            />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* ================= STEP 6: Celebration & Launch ================= */}
                        {step === 6 && (
                            <motion.div
                                key="step-6"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={M3_SPRINGS.expressiveSpatial}
                                className="space-y-4 text-center"
                            >
                                <div className="p-6 rounded-[32px] bg-gradient-to-b from-white to-[#f0f4f9] dark:from-[#1a1b20] dark:to-[#131418] border border-slate-200/80 dark:border-white/[0.08] shadow-md space-y-4">
                                    <div className="w-16 h-16 rounded-[24px] bg-gradient-to-tr from-[#0b57d0] via-[#059669] to-[#f59e0b] text-white flex items-center justify-center mx-auto shadow-lg text-2xl">
                                        ✨
                                    </div>

                                    <div>
                                        <h3 className="text-lg sm:text-xl font-black text-[#1f1f1f] dark:text-white">
                                            {isEnglish ? `Welcome to Ajar, ${profile.name || 'Friend'}!` : `مرحباً بك في تطبيق آجر، ${profile.name || 'يا مبارك'}!`}
                                        </h3>
                                        <p className="text-xs text-[#747775] dark:text-[#8e918f] max-w-sm mx-auto mt-1 leading-relaxed">
                                            {isEnglish 
                                                ? 'Your spiritual preferences are configured. May this companion bring tranquility and continuous rewards.'
                                                : 'تم حفظ كافة تفضيلاتك وربطها بنجاح مع إعدادات التطبيق. نسأل الله أن يجعله رفيقاً مباركاً في مسيرتك الإيمانية.'}
                                        </p>
                                    </div>

                                    {/* Summary Highlights */}
                                    <div className="grid grid-cols-2 gap-2 text-start pt-2">
                                        <div className="p-3 rounded-2xl bg-white dark:bg-[#15161a] border border-slate-200/60 dark:border-white/[0.06]">
                                            <span className="text-[10px] text-[#747775] block font-medium">السمة والمظهر:</span>
                                            <span className="text-xs font-bold text-[#0b57d0] dark:text-[#a8c7fa]">
                                                {isEnglish ? 'Main Theme ✨' : 'الثيم الرئيسي ✨'}
                                            </span>
                                        </div>
                                        <div className="p-3 rounded-2xl bg-white dark:bg-[#15161a] border border-slate-200/60 dark:border-white/[0.06]">
                                            <span className="text-[10px] text-[#747775] block font-medium">خط القراءة المعتمد:</span>
                                            <span className="text-xs font-bold text-[#059669] dark:text-emerald-400">
                                                {QURAN_FONTS.find(f => f.id === (settings.fontFamily || 'Amiri'))?.name.split(' ')[0] || 'الخط الأميري'}
                                            </span>
                                        </div>
                                        <div className="p-3 rounded-2xl bg-white dark:bg-[#15161a] border border-slate-200/60 dark:border-white/[0.06]">
                                            <span className="text-[10px] text-[#747775] block font-medium">المدينة والموقع:</span>
                                            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 truncate block">
                                                📍 {profile.city || 'مكة المكرمة'}
                                            </span>
                                        </div>
                                        <div className="p-3 rounded-2xl bg-white dark:bg-[#15161a] border border-slate-200/60 dark:border-white/[0.06]">
                                            <span className="text-[10px] text-[#747775] block font-medium">الورد والهدف:</span>
                                            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                                                {settings.dailyQuranGoal || 5} صفحات • {settings.dailyDhikrGoal || 100} ذكر
                                            </span>
                                        </div>
                                    </div>

                                    <div className="p-3 rounded-2xl bg-[#c2e7ff]/40 dark:bg-[#004a77]/25 text-[11px] font-bold text-[#001d35] dark:text-[#c2e7ff] flex items-center justify-center gap-1.5">
                                        <ShieldCheck className="w-4 h-4 shrink-0 text-[#0b57d0] dark:text-[#a8c7fa]" />
                                        <span>يمكنك دائماً تعديل أي إعداد من صفحة الإعدادات أو الملف الشخصي</span>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* 🌟 Bottom Action Buttons Bar */}
                <footer className="relative z-10 w-full max-w-xl flex items-center justify-between gap-3 pt-2 pb-1 shrink-0 border-t border-slate-200/60 dark:border-white/[0.06]">
                    {step > 1 ? (
                        <button
                            type="button"
                            onClick={() => {
                                setStep(s => s - 1);
                                triggerHaptic('selection');
                            }}
                            className="px-5 py-3 rounded-full bg-[#f0f4f9] hover:bg-[#e4ecf7] dark:bg-[#1a1b20] dark:hover:bg-[#22242c] text-[#444746] dark:text-[#c4c7c5] font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer border border-slate-200/80 dark:border-white/[0.08]"
                        >
                            <ChevronRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
                            <span>{isEnglish ? 'Back' : 'السابق'}</span>
                        </button>
                    ) : (
                        <div />
                    )}

                    {step < totalSteps ? (
                        <button
                            type="button"
                            onClick={() => {
                                setStep(s => s + 1);
                                triggerHaptic('selection');
                            }}
                            className="px-6 py-3 rounded-full bg-[#0b57d0] hover:bg-[#0842a0] text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 transition-all active:scale-95 cursor-pointer shadow-sm mr-auto"
                        >
                            <span>{isEnglish ? 'Continue' : 'التالي'}</span>
                            <ChevronLeft className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={handleFinish}
                            className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#0b57d0] via-[#059669] to-[#f59e0b] hover:brightness-110 text-white font-black text-sm flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer shadow-md"
                        >
                            <Sparkles className="w-4 h-4" />
                            <span>{isEnglish ? 'Start Using Ajar Now ✨' : 'ابدأ رحلتك الإيمانية مع آجر الآن ✨'}</span>
                        </button>
                    )}
                </footer>
            </motion.div>
        </AnimatePresence>
    );
};

export default OnboardingModal;
