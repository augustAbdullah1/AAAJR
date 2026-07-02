import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Plus, Settings2, Heart, ShieldCheck, Crown, X, Palette, Type, Check, Clock, Sparkles, Layers, Box, Droplet, Sun } from 'lucide-react';
import type { Settings } from '../../types';

interface WidgetsTabProps {
    onBack: () => void;
    settings: Settings;
}

export const WidgetsTab: React.FC<WidgetsTabProps> = ({ onBack, settings }) => {
    const isEnglish = settings.language === 'en';
    const [likedWidgets, setLikedWidgets] = useState<Set<string>>(new Set());
    const [editingWidget, setEditingWidget] = useState<string | null>(null);
    const [widgetConfigs, setWidgetConfigs] = useState<Record<string, { 
        theme: string, 
        fontSize: string, 
        opacity: number, 
        stylePreset?: string, 
        bgColor?: string, 
        textColor?: string, 
        borderRadius?: number,
        borderColor?: string,
        borderWidth?: number,
        blurAmount?: number,
        shadowIntensity?: number
    }>>({});

    const handleInstallClick = () => {
        if (window.alert) {
            window.alert(isEnglish ? 'To add widgets to your home screen, you need to install the application first. Tap "Add to Home Screen" from your browser menu, then long-press on your phone\'s home screen to add the widget.' : 'لإضافة الودجت لشاشة الهاتف، قم بتثبيت التطبيق أولاً من خلال خيار "الإضافة للشاشة الرئيسية" في متصفحك، ثم اضغط مطولاً على شاشة هاتفك الرئيسية لإضافة الودجت.');
        }
    };

    const toggleLike = (id: string) => {
        setLikedWidgets(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const WIDGETS = [
        {
            id: 'samsung_oneui_prayer',
            category: 'prayer',
            titleEn: 'One UI Prayer (Blur)',
            titleAr: 'أوقات الصلاة (واجهة سامسونج)',
            tagEn: 'One UI',
            tagAr: 'One UI',
            isPremium: true,
            status: 'available',
            preview: (
                <div className="w-full h-48 bg-white/40 dark:bg-[#1a1c23]/60 backdrop-blur-2xl rounded-[32px] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.05)] border border-white/40 dark:border-white/10 flex flex-col justify-between relative overflow-hidden">
                    {/* Background color accent based on time of day */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-500/20 blur-3xl rounded-full -translate-x-1/2 translate-y-1/2"></div>
                    
                    <div className="relative z-10 flex justify-between items-start w-full">
                        <div className="text-right flex-1">
                            <div className="text-sm font-bold text-gray-500 dark:text-gray-400">بقي على الصلاة</div>
                            <div className="text-blue-600 dark:text-blue-400 font-mono font-bold text-lg mt-1">01:15:30</div>
                        </div>
                        <div className="text-left flex-1">
                            <div className="text-4xl font-light text-gray-900 dark:text-white font-mono">12:30</div>
                            <div className="text-gray-600 dark:text-gray-300 font-bold mt-1 font-amiri text-lg">الظهر</div>
                        </div>
                    </div>

                    <div className="relative z-10 flex justify-between items-end mt-4 bg-white/50 dark:bg-black/20 rounded-2xl p-3 border border-white/20 dark:border-white/5 shadow-inner">
                        <div className="text-center opacity-50">
                            <div className="text-xs mb-1 font-bold font-amiri">الفجر</div>
                            <div className="text-sm font-mono text-gray-900 dark:text-white">04:30</div>
                        </div>
                        <div className="text-center opacity-50">
                            <div className="text-xs mb-1 font-bold font-amiri">الشروق</div>
                            <div className="text-sm font-mono text-gray-900 dark:text-white">05:45</div>
                        </div>
                        <div className="text-center bg-blue-500/20 text-blue-700 dark:text-blue-400 rounded-xl px-3 py-1 scale-110 shadow-sm border border-blue-500/20">
                            <div className="text-xs mb-1 font-bold font-amiri">الظهر</div>
                            <div className="text-sm font-mono font-bold">12:30</div>
                        </div>
                        <div className="text-center opacity-50">
                            <div className="text-xs mb-1 font-bold font-amiri">العصر</div>
                            <div className="text-sm font-mono text-gray-900 dark:text-white">15:45</div>
                        </div>
                        <div className="text-center opacity-50">
                            <div className="text-xs mb-1 font-bold font-amiri">المغرب</div>
                            <div className="text-sm font-mono text-gray-900 dark:text-white">18:30</div>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: 'samsung_colorful_date',
            category: 'date',
            titleEn: 'Colorful Date (One UI)',
            titleAr: 'التاريخ الملون (واجهة سامسونج)',
            tagEn: 'One UI',
            tagAr: 'One UI',
            isPremium: false,
            status: 'available',
            preview: (
                <div className="w-full h-40 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[32px] p-6 shadow-lg shadow-purple-500/30 flex items-center justify-between relative overflow-hidden">
                    <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
                    
                    <div className="relative z-10 bg-white/20 backdrop-blur-md border border-white/30 rounded-3xl w-24 h-24 flex flex-col items-center justify-center shadow-inner">
                        <div className="text-sm text-white/90 font-bold font-amiri mb-1">ذو الحجة</div>
                        <div className="text-4xl font-light font-mono text-white">28</div>
                    </div>
                    
                    <div className="relative z-10 flex flex-col justify-center text-white text-right">
                        <div className="text-5xl font-black font-amiri mb-1">الجمعة</div>
                        <div className="text-white/80 font-bold tracking-wide">14 يونيو 2026</div>
                    </div>
                </div>
            )
        },
        {
            id: 'prayer_glass',
            category: 'prayer',
            titleEn: 'Next Prayer (Glass)',
            titleAr: 'ويدجت الصلاة التالية (زجاجي)',
            tagEn: 'Premium',
            tagAr: 'مميز',
            isPremium: true,
            status: 'available',
            preview: (
                <div className="w-full h-48 bg-slate-900 rounded-[32px] overflow-hidden relative flex flex-col items-center justify-center border border-white/10 shadow-[inset_0_0_50px_rgba(0,0,0,0.5)]">
                    <div className="absolute inset-0 bg-gradient-to-b from-blue-500/10 to-transparent"></div>
                    
                    {/* Decorative arcs representing day/night */}
                    <svg className="absolute w-full h-full opacity-20 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <path d="M 0,40 Q 50,60 100,40" fill="none" stroke="white" strokeWidth="2" />
                        <path d="M 0,70 Q 50,90 100,70" fill="none" stroke="white" strokeWidth="2" />
                    </svg>

                    <div className="relative z-10 w-full px-8 flex flex-col items-center gap-2">
                        <div className="flex items-center justify-between w-full">
                            <span className="text-4xl font-light text-white tracking-wider font-mono">05:18</span>
                            <span className="text-3xl font-black text-white font-amiri">الفجر</span>
                        </div>
                        <div className="flex items-center justify-between w-full opacity-50">
                            <span className="text-3xl font-light text-white tracking-wider font-mono">09:25</span>
                            <span className="text-2xl font-black text-white font-amiri">العشاء</span>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: 'prayer_classic',
            category: 'prayer',
            titleEn: 'Prayer Times Overview',
            titleAr: 'ويدجت أوقات الصلاة الشامل',
            tagEn: 'Premium',
            tagAr: 'مميز',
            isPremium: true,
            status: 'available',
            preview: (
                <div className="w-full bg-[#1a1b26] rounded-[32px] p-5 border border-white/5">
                    <div className="flex justify-between items-center mb-4 border-b border-blue-500/30 pb-3">
                        <div className="text-amber-500 font-bold text-2xl tracking-widest font-mono">00:05</div>
                        <div className="text-white font-black text-xl font-amiri">الجمعة</div>
                        <div className="text-right">
                            <div className="text-amber-500 font-bold text-sm">العشاء</div>
                            <div className="text-gray-500 text-[10px]">بقي على الأذان</div>
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-sm font-medium">
                        <div>
                            <div className="text-gray-400 mb-1 font-amiri">الفجر</div>
                            <div className="text-white font-mono">04:45</div>
                        </div>
                        <div>
                            <div className="text-gray-400 mb-1 font-amiri">الشروق</div>
                            <div className="text-white font-mono">06:15</div>
                        </div>
                        <div>
                            <div className="text-gray-400 mb-1 font-amiri">الظهر</div>
                            <div className="text-white font-mono">12:35</div>
                        </div>
                        <div className="mt-2">
                            <div className="text-gray-400 mb-1 font-amiri">المغرب</div>
                            <div className="text-white font-mono">06:55</div>
                        </div>
                        <div className="mt-2">
                            <div className="text-amber-500 mb-1 font-amiri font-bold">العشاء</div>
                            <div className="text-amber-500 font-mono font-bold">08:25</div>
                        </div>
                        <div className="mt-2">
                            <div className="text-gray-400 mb-1 font-amiri">العصر</div>
                            <div className="text-white font-mono">04:09</div>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: 'prayer_ring',
            category: 'prayer',
            titleEn: 'Circular Progress',
            titleAr: 'حلقة الصلاة المضيئة',
            tagEn: 'New',
            tagAr: 'جديد',
            isPremium: false,
            status: 'available',
            preview: (
                <div className="w-full h-48 bg-[#0f111a] rounded-[32px] flex items-center justify-center border border-white/5 relative overflow-hidden">
                    <div className="absolute inset-0 bg-emerald-500/5 blur-3xl rounded-full"></div>
                    <div className="relative w-32 h-32 flex items-center justify-center">
                        <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                            <circle cx="64" cy="64" r="60" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
                            <circle cx="64" cy="64" r="60" fill="none" stroke="#10b981" strokeWidth="4" strokeDasharray="377" strokeDashoffset="120" strokeLinecap="round" />
                        </svg>
                        <div className="text-center">
                            <div className="text-2xl font-black text-emerald-400 font-amiri">العصر</div>
                            <div className="text-sm font-mono text-white mt-1">1:45:30</div>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: 'date_thuluth',
            category: 'date',
            titleEn: 'Hijri Month (Thuluth)',
            titleAr: 'ويدجت الشهر الهجري بخط ثلث',
            tagEn: 'Premium',
            tagAr: 'مميز',
            isPremium: true,
            status: 'available',
            preview: (
                <div className="w-full h-36 bg-[#161a2b] rounded-[32px] flex flex-col items-center justify-center border border-white/5 relative overflow-hidden">
                    <div className="absolute text-9xl text-white/5 font-amiri select-none">5</div>
                    <div className="text-5xl text-white font-amiri mb-2 drop-shadow-lg">مُحَرَّم</div>
                    <div className="text-gray-400 text-sm font-medium">5 محرم</div>
                </div>
            )
        },
        {
            id: 'clock_digital',
            category: 'clock',
            titleEn: 'Modern Digital Clock',
            titleAr: 'ويدجت ساعة ديجيتال',
            tagEn: 'New',
            tagAr: 'جديد',
            isPremium: false,
            status: 'available',
            preview: (
                <div className="w-full h-48 bg-[#161a2b] rounded-[32px] flex flex-col items-center justify-center border border-white/5">
                    <div className="text-[5rem] text-white font-mono font-light leading-none tracking-tight flex items-end gap-1">
                        02<span className="text-4xl text-white/50 mb-4">:</span>30
                    </div>
                    <div className="text-gray-400 text-sm mt-2 font-medium">الجمعة، 14 يونيو 2026</div>
                </div>
            )
        },
        {
            id: 'clock_neon',
            category: 'clock',
            titleEn: 'Neon Cyberpunk',
            titleAr: 'ساعة النيون المستقبلية',
            tagEn: 'Premium',
            tagAr: 'مميز',
            isPremium: true,
            status: 'available',
            preview: (
                <div className="w-full h-48 bg-zinc-950 rounded-[32px] flex flex-col items-center justify-center border border-fuchsia-500/20 shadow-[0_0_30px_rgba(217,70,239,0.15)] relative overflow-hidden">
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
                    <div className="text-6xl text-fuchsia-400 font-mono font-black tracking-tighter drop-shadow-[0_0_15px_rgba(217,70,239,0.8)] z-10 flex items-center">
                        23<span className="animate-pulse opacity-50 mx-1">:</span>59
                    </div>
                    <div className="text-cyan-400 text-xs tracking-[0.3em] uppercase mt-3 z-10 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]">System Active</div>
                </div>
            )
        },
        {
            id: 'lunar_phases',
            category: 'date',
            titleEn: 'Lunar Phase Calendar',
            titleAr: 'التقويم القمري',
            tagEn: 'Premium',
            tagAr: 'مميز',
            isPremium: true,
            status: 'available',
            preview: (
                <div className="w-full h-48 bg-gradient-to-b from-[#0B0F19] to-[#1A1F35] rounded-[32px] flex flex-col items-center justify-center border border-indigo-500/20 relative overflow-hidden">
                    {/* Stars */}
                    <div className="absolute inset-0 opacity-50" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '15px 15px' }}></div>
                    {/* Moon */}
                    <div className="w-20 h-20 rounded-full bg-slate-200 shadow-[0_0_40px_rgba(226,232,240,0.5)] relative z-10 overflow-hidden mb-3">
                        <div className="absolute inset-0 bg-black/60 rounded-full" style={{ clipPath: 'circle(50% at 75% 50%)' }}></div>
                    </div>
                    <div className="text-white text-lg font-amiri tracking-wider z-10 drop-shadow-md">١٤ ربيع الأول</div>
                    <div className="text-indigo-300 text-xs tracking-widest uppercase mt-1 z-10 font-bold">Badr Phase</div>
                </div>
            )
        },
        {
            id: 'minimal_dot',
            category: 'clock',
            titleEn: 'Abstract Dot Time',
            titleAr: 'الوقت المجرد',
            tagEn: 'New',
            tagAr: 'جديد',
            isPremium: false,
            status: 'available',
            preview: (
                <div className="w-full h-40 bg-[#e5e5e5] dark:bg-[#111] rounded-[32px] flex items-center justify-center relative overflow-hidden">
                    {/* Concentric circles */}
                    <div className="absolute w-64 h-64 border border-black/5 dark:border-white/5 rounded-full"></div>
                    <div className="absolute w-48 h-48 border border-black/5 dark:border-white/5 rounded-full"></div>
                    <div className="absolute w-32 h-32 border border-black/10 dark:border-white/10 rounded-full"></div>
                    
                    {/* The Dot (representing hour) */}
                    <div className="absolute w-full h-full flex items-center justify-center animate-[spin_60s_linear_infinite]">
                        <div className="w-4 h-4 bg-orange-500 rounded-full shadow-[0_0_15px_rgba(249,115,22,0.6)] translate-y-[-48px]"></div>
                    </div>
                    
                    {/* Center text */}
                    <div className="z-10 font-mono text-xl font-bold text-black/80 dark:text-white/80 tracking-tighter">04:20</div>
                </div>
            )
        },
        {
            id: 'adhkar_translucent',
            category: 'misc',
            titleEn: 'Adhkar (Translucent)',
            titleAr: 'ويدجت مسبحة الأذكار',
            tagEn: 'New',
            tagAr: 'جديد',
            isPremium: false,
            status: 'available',
            preview: (
                <div className="w-full bg-[#161a2b] rounded-[32px] p-6 border border-white/5 text-center flex flex-col items-center relative overflow-hidden">
                    <div className="text-lg text-white font-amiri leading-relaxed mb-4">
                        اللهم إني أسألك العافية في الدنيا والآخرة
                    </div>
                    <div className="text-gray-400 text-sm font-mono mb-4">3/10</div>
                    <div className="flex items-center gap-8 text-gray-400">
                        <div className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10">{'<'}</div>
                        <div className="w-10 h-10 flex items-center justify-center rounded-full border border-white/20 text-white">↻</div>
                        <div className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10">{'>'}</div>
                    </div>
                </div>
            )
        },
        {
            id: 'weather_prayer',
            category: 'prayer',
            titleEn: 'Weather & Prayer Times',
            titleAr: 'ويدجت الطقس والصلاة',
            tagEn: 'Premium',
            tagAr: 'مميز',
            isPremium: true,
            status: 'available',
            preview: (
                <div className="w-full bg-[#161a2b] rounded-[32px] p-5 border border-white/5 relative">
                    <div className="absolute top-4 right-4 text-amber-500/20 text-6xl font-amiri opacity-50">الجمعة</div>
                    
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex flex-col">
                            <span className="text-4xl font-mono text-white">05:34</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xl font-mono text-white">23°</span>
                            <span className="text-gray-400 text-sm">☁️</span>
                        </div>
                    </div>

                    <div className="w-full h-1 bg-white/10 rounded-full mb-3 relative">
                        <div className="absolute top-0 right-0 h-full bg-amber-500 rounded-full" style={{ width: '45%' }}></div>
                    </div>

                    <div className="flex justify-between text-center text-xs font-medium">
                        <div>
                            <div className="text-white mb-1 font-amiri">العشاء</div>
                            <div className="text-gray-400 font-mono">19:45</div>
                        </div>
                        <div>
                            <div className="text-white mb-1 font-amiri">المغرب</div>
                            <div className="text-gray-400 font-mono">18:15</div>
                        </div>
                        <div>
                            <div className="text-amber-500 font-bold mb-1 font-amiri">العصر</div>
                            <div className="text-amber-500 font-bold font-mono">15:45</div>
                        </div>
                        <div>
                            <div className="text-white mb-1 font-amiri">الظهر</div>
                            <div className="text-gray-400 font-mono">12:30</div>
                        </div>
                        <div>
                            <div className="text-white mb-1 font-amiri">الفجر</div>
                            <div className="text-gray-400 font-mono">05:22</div>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: 'sun_tracker',
            category: 'prayer',
            titleEn: 'Celestial Arc',
            titleAr: 'قوس السماء',
            tagEn: 'Artistic',
            tagAr: 'فني',
            isPremium: true,
            status: 'available',
            preview: (
                <div className="w-full h-48 bg-[#0a0a0a] rounded-[32px] p-5 relative overflow-hidden flex flex-col justify-end border border-white/5">
                    {/* The Arc */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[20%] w-[120%] aspect-square rounded-full border border-dashed border-white/20"></div>
                    
                    {/* The Sun */}
                    <div className="absolute top-[40%] left-[30%] w-8 h-8 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-full shadow-[0_0_30px_rgba(245,158,11,0.6)] flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>

                    <div className="relative z-10 flex justify-between items-end w-full px-2">
                        <div className="text-center">
                            <div className="text-white/40 text-[10px] font-bold tracking-widest font-mono">18:30</div>
                            <div className="text-white font-amiri text-sm mt-1">المغرب</div>
                        </div>
                        <div className="text-center pb-4">
                            <div className="text-amber-500 text-3xl font-light font-mono drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]">15:45</div>
                            <div className="text-amber-400 font-bold font-amiri text-lg mt-1 tracking-widest">العصر</div>
                        </div>
                        <div className="text-center">
                            <div className="text-white/40 text-[10px] font-bold tracking-widest font-mono">12:30</div>
                            <div className="text-white font-amiri text-sm mt-1">الظهر</div>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: 'abstract_shapes',
            category: 'date',
            titleEn: 'Aura Date',
            titleAr: 'تاريخ الهالة',
            tagEn: 'New',
            tagAr: 'جديد',
            isPremium: false,
            status: 'available',
            preview: (
                <div className="w-full h-48 bg-white dark:bg-[#121212] rounded-[32px] overflow-hidden relative flex items-center justify-center border border-black/5 dark:border-white/5">
                    {/* Abstract colorful shapes */}
                    <div className="absolute -top-10 -left-10 w-40 h-40 bg-pink-500/30 dark:bg-pink-500/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-[40px] animate-pulse"></div>
                    <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-blue-500/30 dark:bg-blue-500/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-[40px] animate-pulse" style={{ animationDelay: '2s' }}></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-purple-500/30 dark:bg-purple-500/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-[40px] animate-pulse" style={{ animationDelay: '4s' }}></div>
                    
                    <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="text-5xl font-black text-gray-900 dark:text-white tracking-tighter drop-shadow-sm font-amiri">الجمعة</div>
                        <div className="text-sm font-bold text-gray-500 dark:text-gray-400 mt-2 tracking-[0.2em] uppercase font-mono">14 Jun 2026</div>
                    </div>
                </div>
            )
        },
        {
            id: 'quran_tracker',
            category: 'misc',
            titleEn: 'Quran Tracker',
            titleAr: 'متتبع الختمة',
            tagEn: 'Coming Soon',
            tagAr: 'قريباً',
            isPremium: false,
            status: 'coming_soon',
            preview: (
                <div className="w-full h-36 bg-slate-800/50 rounded-[32px] flex items-center justify-center border border-dashed border-white/20 relative overflow-hidden opacity-70">
                    <div className="flex flex-col items-center gap-3">
                        <Clock className="text-blue-400/50" size={32} />
                        <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">{isEnglish ? 'In Development' : 'قيد التطوير'}</span>
                    </div>
                </div>
            )
        },
        {
            id: 'islamic_geometry',
            category: 'date',
            titleEn: 'Islamic Pattern Date',
            titleAr: 'تاريخ بنقش إسلامي',
            tagEn: 'Coming Soon',
            tagAr: 'قريباً',
            isPremium: true,
            status: 'coming_soon',
            preview: (
                <div className="w-full h-48 bg-amber-900/10 rounded-[32px] flex items-center justify-center border border-dashed border-amber-500/20 relative overflow-hidden opacity-70">
                    <div className="flex flex-col items-center gap-3">
                        <Sparkles className="text-amber-500/50" size={32} />
                        <span className="text-sm font-bold text-amber-500/60 uppercase tracking-widest">{isEnglish ? 'Coming Soon' : 'قريباً'}</span>
                    </div>
                </div>
            )
        }
    ];

    const filteredWidgets = WIDGETS;

    const renderPreview = (widget: any, config: any) => {
        if (!widget) return null;
        const stylePreset = config?.stylePreset || 'default';
        const opacity = (config?.opacity ?? 100) / 100;
        const radius = config?.borderRadius ?? 32;
        const bgColor = config?.bgColor;
        const textColor = config?.textColor;
        const borderColor = config?.borderColor;
        const borderWidth = config?.borderWidth ?? 0;
        const blurAmount = config?.blurAmount ?? (stylePreset === 'glassify' || stylePreset === 'fluid' || stylePreset === 'frosted' ? 32 : 0);
        const shadowIntensity = config?.shadowIntensity ?? (stylePreset === 'oneui' ? 20 : stylePreset === 'frosted' ? 40 : 0);
        
        let extraClasses = '';
        let overlay = null;

        if (stylePreset === 'oneui') {
            extraClasses = 'overflow-hidden scale-[1.02]';
            overlay = <div className="absolute inset-0 bg-black/10 pointer-events-none z-0" style={{ backdropFilter: `blur(${blurAmount}px)` }}></div>;
        } else if (stylePreset === 'glassify') {
            extraClasses = 'bg-white/10 dark:bg-black/10 overflow-hidden';
        } else if (stylePreset === 'frosted') {
            extraClasses = 'bg-white/5 dark:bg-black/5 overflow-hidden saturate-[150%]';
            overlay = <div className="absolute inset-0 bg-white/5 dark:bg-white/5 border border-white/20 pointer-events-none z-0" style={{ backdropFilter: `blur(${blurAmount}px)` }}></div>;
        } else if (stylePreset === 'fluid') {
            extraClasses = 'overflow-hidden';
            overlay = (
                <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/40 blur-[60px] rounded-full translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/40 blur-[60px] rounded-full -translate-x-1/2 translate-y-1/2 animate-pulse" style={{ animationDelay: '1s' }}></div>
                    <div className="absolute inset-0 bg-white/5" style={{ backdropFilter: `blur(${blurAmount}px)` }}></div>
                </div>
            );
        }

        const scale = config?.fontSize === 'Large' ? 'scale(1.05)' : config?.fontSize === 'Small' ? 'scale(0.95)' : 'scale(1)';
        const widgetId = `widget-${widget.id}`;

        return (
            <div 
                className={`relative transition-all duration-300 ${extraClasses} ${widgetId}`}
                style={{ 
                    opacity, 
                    transform: stylePreset === 'oneui' ? undefined : scale,
                    borderRadius: radius,
                    backdropFilter: stylePreset !== 'fluid' && stylePreset !== 'oneui' && blurAmount > 0 ? `blur(${blurAmount}px)` : undefined,
                    boxShadow: shadowIntensity > 0 ? `0 10px 40px rgba(0,0,0,${shadowIntensity / 100})` : undefined,
                }}
            >
                <style>{`
                    ${bgColor ? `.${widgetId} .widget-inner-container > div { background: ${bgColor === 'transparent' ? 'transparent' : bgColor} !important; }` : ''}
                    ${radius !== 32 ? `.${widgetId} .widget-inner-container > div { border-radius: ${radius}px !important; }` : ''}
                    ${textColor ? `.${widgetId} .widget-inner-container * { color: ${textColor} !important; }` : ''}
                    ${borderWidth > 0 ? `.${widgetId} .widget-inner-container > div { border: ${borderWidth}px solid ${borderColor || 'rgba(255,255,255,0.2)'} !important; }` : ''}
                `}</style>
                {overlay}
                <div className="relative z-10 transition-transform duration-300 widget-inner-container" style={{ transform: scale }}>
                    {widget.preview}
                </div>
            </div>
        );
    };

    return (
        <div className="w-full h-full flex flex-col bg-[#0f111a] text-white overflow-hidden relative" dir={isEnglish ? 'ltr' : 'rtl'}>
            
            {/* Background Orbs and Frosted Blur overlay */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-blue-600/30 blur-[100px] rounded-full mix-blend-screen animate-pulse"></div>
                <div className="absolute top-[40%] -right-[20%] w-[60%] h-[60%] bg-purple-600/30 blur-[120px] rounded-full mix-blend-screen animate-pulse" style={{ animationDelay: '2s' }}></div>
                <div className="absolute -bottom-[10%] left-[20%] w-[50%] h-[50%] bg-emerald-600/20 blur-[100px] rounded-full mix-blend-screen animate-pulse" style={{ animationDelay: '4s' }}></div>
                <div className="absolute inset-0 bg-black/40 backdrop-blur-[60px] z-0"></div>
            </div>

            {/* Content wrapper with z-index */}
            <div className="relative z-10 w-full h-full flex flex-col">
                {/* Header */}
                <div className="flex-shrink-0 pt-6 pb-2 px-4 flex items-center justify-between">
                <button 
                    onClick={onBack}
                    className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-all active:scale-95"
                >
                    {isEnglish ? <ArrowLeft size={20} /> : <ArrowLeft size={20} className="rotate-180" />}
                </button>
                <h1 className="text-lg font-black text-white flex-1 text-center font-amiri">
                    {isEnglish ? 'Widgets Gallery' : 'الويدجت العربي'}
                </h1>
                <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]">
                    <ShieldCheck size={20} />
                </div>
            </div>

            {/* Widgets List */}
            <div className="flex-1 overflow-y-auto px-4 pb-24 space-y-6 pt-2 no-scrollbar">
                {filteredWidgets.map((widget, i) => (
                    <motion.div 
                        key={widget.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex flex-col gap-3"
                    >
                        {/* Widget Preview Box */}
                        {renderPreview(widget, widgetConfigs[widget.id])}

                        {/* Title & Tag */}
                        <div className="flex items-center justify-between px-1">
                            <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                                widget.tagEn === 'New' 
                                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                                    : 'bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center gap-1'
                            }`}>
                                {widget.tagEn !== 'New' && <Crown size={12} />}
                                {isEnglish ? widget.tagEn : widget.tagAr}
                            </div>
                            <h3 className="font-bold text-sm text-gray-200">
                                {isEnglish ? widget.titleEn : widget.titleAr}
                            </h3>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2">
                            <button 
                                onClick={() => widget.status === 'available' && setEditingWidget(widget.id)}
                                disabled={widget.status !== 'available'}
                                className={`w-12 h-12 rounded-[20px] bg-white/5 border border-white/10 flex items-center justify-center transition-all ${
                                    widget.status === 'available' ? 'text-gray-400 hover:text-white hover:bg-white/10 active:scale-95 cursor-pointer' : 'opacity-30 cursor-not-allowed'
                                }`}
                            >
                                <Settings2 size={20} />
                            </button>
                            
                            <button 
                                onClick={widget.status === 'available' ? handleInstallClick : undefined}
                                disabled={widget.status !== 'available'}
                                className={`flex-1 h-12 rounded-[20px] font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                                    widget.status !== 'available'
                                        ? 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/5'
                                        : widget.isPremium 
                                            ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-white shadow-lg shadow-amber-500/20 active:scale-95' 
                                            : 'bg-blue-600 text-white shadow-lg shadow-blue-500/20 active:scale-95'
                                }`}
                            >
                                {widget.status === 'coming_soon' ? (
                                    <>
                                        <Clock size={18} />
                                        {isEnglish ? 'Coming Soon' : 'قريباً'}
                                    </>
                                ) : (
                                    <>
                                        <Plus size={18} />
                                        {isEnglish 
                                            ? (widget.isPremium ? 'Unlock Premium' : 'Add to Home Screen')
                                            : (widget.isPremium ? 'إضافة للشاشة (مميزة)' : 'إضافة للشاشة')
                                        }
                                    </>
                                )}
                            </button>

                            <button 
                                onClick={() => toggleLike(widget.id)}
                                className={`w-12 h-12 rounded-[20px] border flex items-center justify-center active:scale-95 transition-all ${
                                    likedWidgets.has(widget.id)
                                        ? 'bg-rose-500/20 border-rose-500/40 text-rose-500'
                                        : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
                                }`}
                            >
                                <Heart size={20} className={likedWidgets.has(widget.id) ? 'fill-current' : ''} />
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>

            </div>

            {/* Settings Modal */}
            <AnimatePresence>
                {editingWidget && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4"
                        onClick={() => setEditingWidget(null)}
                    >
                        <motion.div 
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                            className="bg-[#161a2b] w-full sm:max-w-md sm:rounded-[32px] rounded-t-[32px] overflow-hidden border-t sm:border border-white/10 flex flex-col max-h-[85vh]"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between p-5 border-b border-white/5">
                                <h3 className="font-bold text-lg">{isEnglish ? 'Widget Settings' : 'إعدادات الودجت'}</h3>
                                <button 
                                    onClick={() => setEditingWidget(null)}
                                    className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                            
                            <div className="p-5 overflow-y-auto flex-1 space-y-6">
                                {/* Live Preview */}
                                <div className="mb-2">
                                    <label className="flex items-center gap-2 text-sm font-bold text-gray-300 mb-3">
                                        <Sparkles size={16} className="text-amber-400" />
                                        {isEnglish ? 'Live Preview' : 'معاينة حية'}
                                    </label>
                                    <div className="bg-black/20 rounded-[32px] p-2 border border-white/5">
                                        {renderPreview(WIDGETS.find(w => w.id === editingWidget), widgetConfigs[editingWidget as string])}
                                    </div>
                                </div>

                                {/* Style Preset */}
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-bold text-gray-300 mb-3">
                                        <Layers size={16} className="text-purple-400" />
                                        {isEnglish ? 'Style Preset' : 'نمط التصميم'}
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[
                                            { id: 'default', labelEn: 'Default', labelAr: 'الافتراضي' },
                                            { id: 'oneui', labelEn: 'One UI', labelAr: 'One UI' },
                                            { id: 'glassify', labelEn: 'Glassify', labelAr: 'شفاف زجاجي' },
                                            { id: 'frosted', labelEn: 'Frosted', labelAr: 'زجاج ضبابي' },
                                            { id: 'fluid', labelEn: 'Fluid Glass', labelAr: 'ألوان مائعة + زجاج' },
                                        ].map(preset => (
                                            <button
                                                key={preset.id}
                                                className={`py-3 px-2 rounded-xl text-xs font-bold transition-all border ${
                                                    (widgetConfigs[editingWidget as string]?.stylePreset || 'default') === preset.id
                                                        ? 'bg-purple-500/20 text-purple-400 border-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.15)]'
                                                        : 'bg-white/5 text-gray-400 border-white/5 hover:text-white hover:bg-white/10'
                                                }`}
                                                onClick={() => setWidgetConfigs(prev => ({
                                                    ...prev,
                                                    [editingWidget as string]: { ...prev[editingWidget as string], stylePreset: preset.id }
                                                }))}
                                            >
                                                {isEnglish ? preset.labelEn : preset.labelAr}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Font Size */}
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-bold text-gray-300 mb-3">
                                        <Type size={16} className="text-emerald-400" />
                                        {isEnglish ? 'Font Size' : 'حجم الخط'}
                                    </label>
                                    <div className="flex bg-white/5 rounded-2xl p-1 border border-white/5">
                                        {['Small', 'Medium', 'Large'].map((size) => (
                                            <button
                                                key={size}
                                                className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${
                                                    (widgetConfigs[editingWidget]?.fontSize || 'Medium') === size
                                                        ? 'bg-emerald-500/20 text-emerald-400'
                                                        : 'text-gray-400 hover:text-white'
                                                }`}
                                                onClick={() => setWidgetConfigs(prev => ({
                                                    ...prev,
                                                    [editingWidget]: { ...prev[editingWidget], fontSize: size }
                                                }))}
                                            >
                                                {isEnglish 
                                                    ? size 
                                                    : size === 'Small' ? 'صغير' : size === 'Medium' ? 'متوسط' : 'كبير'
                                                }
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Background Color Custom */}
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-bold text-gray-300 mb-3">
                                        <Palette size={16} className="text-pink-400" />
                                        {isEnglish ? 'Custom Background' : 'لون خلفية مخصص'}
                                    </label>
                                    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                                        {[undefined, 'transparent', '#000000', '#ffffff', '#1e293b', '#0f172a', '#7c3aed', '#059669', '#dc2626', '#d97706'].map((color, idx) => (
                                            <button
                                                key={idx}
                                                className={`flex-shrink-0 w-10 h-10 rounded-xl border-2 transition-all relative overflow-hidden ${
                                                    widgetConfigs[editingWidget as string]?.bgColor === color
                                                        ? 'border-blue-500 scale-110' 
                                                        : 'border-white/10 hover:border-white/30'
                                                }`}
                                                style={{ background: color === 'transparent' ? 'repeating-linear-gradient(45deg, #333 25%, transparent 25%, transparent 75%, #333 75%, #333), repeating-linear-gradient(45deg, #333 25%, transparent 25%, transparent 75%, #333 75%, #333)' : color, backgroundSize: color === 'transparent' ? '10px 10px' : undefined, backgroundPosition: color === 'transparent' ? '0 0, 5px 5px' : undefined }}
                                                onClick={() => setWidgetConfigs(prev => ({
                                                    ...prev,
                                                    [editingWidget as string]: { ...prev[editingWidget as string], bgColor: color }
                                                }))}
                                            >
                                                {!color && <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white/50">Auto</div>}
                                                {widgetConfigs[editingWidget as string]?.bgColor === color && color && (
                                                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                                        <Check size={16} className={color === '#ffffff' ? 'text-black' : 'text-white'} />
                                                    </div>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Text Color Custom */}
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-bold text-gray-300 mb-3">
                                        <Type size={16} className="text-yellow-400" />
                                        {isEnglish ? 'Text Color' : 'لون النص'}
                                    </label>
                                    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                                        {[undefined, '#ffffff', '#000000', '#94a3b8', '#38bdf8', '#34d399', '#fbbf24', '#f87171', '#c084fc'].map((color, idx) => (
                                            <button
                                                key={idx}
                                                className={`flex-shrink-0 w-10 h-10 rounded-xl border-2 transition-all relative ${
                                                    widgetConfigs[editingWidget as string]?.textColor === color
                                                        ? 'border-blue-500 scale-110' 
                                                        : 'border-white/10 hover:border-white/30'
                                                }`}
                                                style={{ backgroundColor: color || '#222' }}
                                                onClick={() => setWidgetConfigs(prev => ({
                                                    ...prev,
                                                    [editingWidget as string]: { ...prev[editingWidget as string], textColor: color }
                                                }))}
                                            >
                                                {!color && <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white/50">Auto</div>}
                                                {widgetConfigs[editingWidget as string]?.textColor === color && color && (
                                                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                                        <Check size={16} className={color === '#ffffff' ? 'text-black' : 'text-white'} />
                                                    </div>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Border Radius */}
                                <div>
                                    <label className="flex justify-between items-center text-sm font-bold text-gray-300 mb-3">
                                        <span>{isEnglish ? 'Corner Roundness' : 'انحناء الزوايا'}</span>
                                        <span className="text-blue-400">{widgetConfigs[editingWidget as string]?.borderRadius ?? 32}px</span>
                                    </label>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="64" 
                                        step="4"
                                        value={widgetConfigs[editingWidget as string]?.borderRadius ?? 32}
                                        onChange={(e) => setWidgetConfigs(prev => ({
                                            ...prev,
                                            [editingWidget as string]: { ...prev[editingWidget as string], borderRadius: parseInt(e.target.value) }
                                        }))}
                                        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                    />
                                </div>

                                {/* Widget Opacity */}
                                <div>
                                    <label className="flex justify-between items-center text-sm font-bold text-gray-300 mb-3">
                                        <span>{isEnglish ? 'Widget Opacity' : 'شفافية الودجت'}</span>
                                        <span className="text-blue-400">{widgetConfigs[editingWidget]?.opacity ?? 100}%</span>
                                    </label>
                                    <input 
                                        type="range" 
                                        min="10" 
                                        max="100" 
                                        step="10"
                                        value={widgetConfigs[editingWidget]?.opacity ?? 100}
                                        onChange={(e) => setWidgetConfigs(prev => ({
                                            ...prev,
                                            [editingWidget]: { ...prev[editingWidget], opacity: parseInt(e.target.value) }
                                        }))}
                                        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                    />
                                </div>

                                {/* Border Color Custom */}
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-bold text-gray-300 mb-3">
                                        <Box size={16} className="text-emerald-400" />
                                        {isEnglish ? 'Border Color' : 'لون الإطار'}
                                    </label>
                                    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                                        {[undefined, 'transparent', '#ffffff', '#000000', '#94a3b8', '#38bdf8', '#34d399', '#fbbf24', '#f87171', '#c084fc'].map((color, idx) => (
                                            <button
                                                key={idx}
                                                className={`flex-shrink-0 w-10 h-10 rounded-xl border-2 transition-all relative ${
                                                    widgetConfigs[editingWidget as string]?.borderColor === color
                                                        ? 'border-emerald-500 scale-110' 
                                                        : 'border-white/10 hover:border-white/30'
                                                }`}
                                                style={{ backgroundColor: color || '#222' }}
                                                onClick={() => setWidgetConfigs(prev => ({
                                                    ...prev,
                                                    [editingWidget as string]: { ...prev[editingWidget as string], borderColor: color }
                                                }))}
                                            >
                                                {!color && <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white/50">Auto</div>}
                                                {widgetConfigs[editingWidget as string]?.borderColor === color && color && (
                                                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                                        <Check size={16} className={color === '#ffffff' ? 'text-black' : 'text-white'} />
                                                    </div>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Border Width */}
                                <div>
                                    <label className="flex justify-between items-center text-sm font-bold text-gray-300 mb-3">
                                        <span>{isEnglish ? 'Border Width' : 'سُمك الإطار'}</span>
                                        <span className="text-emerald-400">{widgetConfigs[editingWidget as string]?.borderWidth ?? 1}px</span>
                                    </label>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="10" 
                                        step="1"
                                        value={widgetConfigs[editingWidget as string]?.borderWidth ?? 1}
                                        onChange={(e) => setWidgetConfigs(prev => ({
                                            ...prev,
                                            [editingWidget as string]: { ...prev[editingWidget as string], borderWidth: parseInt(e.target.value) }
                                        }))}
                                        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                    />
                                </div>

                                {/* Blur Intensity */}
                                <div>
                                    <label className="flex justify-between items-center text-sm font-bold text-gray-300 mb-3">
                                        <span className="flex items-center gap-2">
                                            <Droplet size={16} className="text-cyan-400" />
                                            {isEnglish ? 'Blur Effect' : 'تأثير الضبابية'}
                                        </span>
                                        <span className="text-cyan-400">{widgetConfigs[editingWidget as string]?.blurAmount ?? 16}px</span>
                                    </label>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="64" 
                                        step="4"
                                        value={widgetConfigs[editingWidget as string]?.blurAmount ?? 16}
                                        onChange={(e) => setWidgetConfigs(prev => ({
                                            ...prev,
                                            [editingWidget as string]: { ...prev[editingWidget as string], blurAmount: parseInt(e.target.value) }
                                        }))}
                                        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                                    />
                                </div>

                                {/* Shadow Intensity */}
                                <div>
                                    <label className="flex justify-between items-center text-sm font-bold text-gray-300 mb-3">
                                        <span className="flex items-center gap-2">
                                            <Sun size={16} className="text-orange-400" />
                                            {isEnglish ? 'Shadow Intensity' : 'قوة الظل'}
                                        </span>
                                        <span className="text-orange-400">{(widgetConfigs[editingWidget as string]?.shadowIntensity ?? 20) / 100}</span>
                                    </label>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="100" 
                                        step="10"
                                        value={widgetConfigs[editingWidget as string]?.shadowIntensity ?? 20}
                                        onChange={(e) => setWidgetConfigs(prev => ({
                                            ...prev,
                                            [editingWidget as string]: { ...prev[editingWidget as string], shadowIntensity: parseInt(e.target.value) }
                                        }))}
                                        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-orange-500"
                                    />
                                </div>
                            </div>
                            
                            <div className="p-5 border-t border-white/5 bg-black/20">
                                <button 
                                    onClick={() => setEditingWidget(null)}
                                    className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
                                >
                                    {isEnglish ? 'Save Settings' : 'حفظ الإعدادات'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

