import { UnifiedHeader } from '../ui/UnifiedHeader';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Heart, Mail, Share2, Star, Shield, Code, Sparkles, Globe, Fingerprint, Layers, BookOpen, Compass, AlertTriangle, Copyright, Scale, UserCheck, ShieldCheck, Lock } from 'lucide-react';
import BackButton from '../ui/BackButton';
import useLocalStorage from '../../hooks/useLocalStorage';
import { DEFAULT_SETTINGS } from '../../constants';

interface AboutTabProps {
    onBack: () => void;
}

const AboutTab: React.FC<AboutTabProps> = ({ onBack }) => {
    const [settings] = useLocalStorage('settings', DEFAULT_SETTINGS);
    const isEnglish = settings.language === 'en';
    const [activeSection, setActiveSection] = useState<string | null>(null);

    const toggleSection = (section: string) => {
        setActiveSection(activeSection === section ? null : section);
    };

    const containerVariants: any = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants: any = {
        hidden: { opacity: 0, y: 20 },
        visible: { 
            opacity: 1, 
            y: 0, 
            transition: { type: "spring", stiffness: 200, damping: 20 } 
        }
    };

    const appFeatures = isEnglish ? [
        { id: 'quran', title: "Holy Quran", icon: BookOpen, desc: "Recite and track your daily Quran reading in an innovative, eye-comfortable style with auto-saving progress." },
        { id: 'dhikr', title: "Dhikr & Supplications", icon: Heart, desc: "Hisn al-Muslim at your fingertips, morning and evening dhikr, and comprehensive supplications with a smart tasbih counter." },
        { id: 'istikhara', title: "Istikhara & Guidance", icon: Compass, desc: "A practical step-by-step interactive guide to performing Istikhara prayer with a log to save and track your Istikharas." },
        { id: 'tracking', title: "Tracking & Accountability", icon: Layers, desc: "An integrated system to track acts of worship and prayers, helping you stay consistent and persistent." }
    ] : [
        { id: 'quran', title: "القرآن الكريم", icon: BookOpen, desc: "تلاوة ومتابعة الورد القرآني بأسلوب مبتكر ومريح للعين، مع حفظ تلقائي لتقدمك." },
        { id: 'dhikr', title: "الأذكار والأدعية", icon: Heart, desc: "حصن المسلم بين يديك، أذكار الصباح والمساء وأدعية جامعة مع عداد ذكي للتسبيح." },
        { id: 'istikhara', title: "الاستخارة وتفويض الأمر", icon: Compass, desc: "دليل عملي تفاعلي لأداء صلاة الاستخارة خطوة بخطوة مع سجل لحفظ استخاراتك ومتابعة أثرها." },
        { id: 'tracking', title: "المتابعة والمحاسبة", icon: Layers, desc: "نظام متكامل لتتبع الطاعات والصلوات، يعينك على الاستمرار والمداومة." }
    ];

    return (
        <div className="flex flex-col h-full overflow-y-auto custom-scroll w-full bg-gray-50/50 dark:bg-[#0a0a0a] relative overflow-hidden font-sans" dir={isEnglish ? 'ltr' : 'rtl'}>
            <div className="pt-4 w-full z-20 relative px-2">
                <UnifiedHeader 
                    title={isEnglish ? 'About App' : 'عن التطبيق'} 
                    subtitle={isEnglish ? 'Identity & Documentation' : 'هوية وموثق'} 
                    icon={<Sparkles className="w-5 h-5"/>} 
                    color="var(--theme-accent, var(--theme-accent))" 
                />
            </div>

            {/* Subtle Aesthetic Background */}
            <div className="absolute top-0 right-0 w-full h-[400px] bg-gradient-to-b from-emerald-500/10 via-emerald-500/5 to-transparent blur-[80px] pointer-events-none" />
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay pointer-events-none" />

            <div className="px-5 pb-32 z-10 relative mt-6">
                <motion.div 
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="space-y-8 relative z-10"
                >
                    {/* Hero Section */}
                    <motion.div variants={itemVariants} className="flex flex-col items-center justify-center py-6">
                        <div className="w-28 h-28 rounded-[2rem] bg-gradient-to-br from-emerald-400 to-teal-600 p-[2px] shadow-2xl shadow-emerald-500/20 mb-6 relative group">
                            <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full scale-110 group-hover:scale-125 transition-transform duration-700" />
                            <div className="w-full h-full bg-[var(--card-bg)] rounded-[2rem] flex items-center justify-center relative overflow-hidden">
                                <Sparkles className="w-12 h-12 text-emerald-500" />
                                <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/10 to-transparent" />
                            </div>
                        </div>
                        
                        <h2 className="text-5xl font-black text-[var(--card-text)] mb-2 font-amiri">
                            {isEnglish ? 'Ajar' : 'آجر'}
                        </h2>
                        <div className="flex items-center gap-2 mb-6">
                            <span className="px-3 py-1 bg-[var(--card-border)] text-gray-600 dark:text-zinc-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-gray-200 dark:border-zinc-700">
                                {isEnglish ? 'Version 1.0.0' : 'الإصدار 1.0.0'}
                            </span>
                            <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
                                {isEnglish ? 'Islamic Companion' : 'تطبيق إسلامي شامل'}
                            </span>
                        </div>
                        
                        {/* Developer Badge */}
                        <div className="inline-flex items-center gap-3 px-5 py-3 bg-[var(--card-bg)]/80 backdrop-blur-md rounded-2xl border border-[var(--card-border)] shadow-sm">
                            <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                                <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div className="text-start">
                                <p className="text-[10px] text-[var(--card-text-muted)] font-bold uppercase tracking-wider">
                                    {isEnglish ? 'DEVELOPED BY' : 'تطوير وبرمجة'}
                                </p>
                                <p className="text-sm font-black text-[var(--card-text)]">
                                    {isEnglish ? 'Abdullah Ahmed Abushakir' : 'عبدالله احمد أبوشكير'}
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    {/* App Concept */}
                    <motion.div variants={itemVariants} className="bg-[var(--card-bg)] rounded-[32px] p-8 border border-[var(--card-border)] shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl" />
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                                <Fingerprint size={20} />
                            </div>
                            <h3 className="text-xl font-black text-[var(--card-text)] font-amiri">
                                {isEnglish ? 'Concept of the App' : 'نبذة عن التطبيق'}
                            </h3>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-zinc-300 leading-[2] font-semibold text-start">
                            {isEnglish 
                                ? '"Ajar" is not just an Islamic application, but your spiritual companion and calm technological space. It has been meticulously designed to be a digital retreat that helps you remember Allah, recite His Book, practice self-accountability, and surrender your affairs to your Creator. We have combined the beauty of heritage with modern design to provide you with a distraction-free spiritual experience.' 
                                : '"آجر" ليس مجرد تطبيق إسلامي، بل هو رفيقك الروحي ومساحتك التقنية الهادئة. تم تصميمه بعناية فائقة ليكون خلوة رقمية تعينك على ذكر الله، تلاوة كتابه، محاسبة الذات، وتفويض الأمر لخالقه. جمعنا فيه بين جمال التراث وعصرية التصميم لنوفر لك تجربة إيمانية لا تشوبها المشتتات التقنية.'}
                        </p>
                    </motion.div>

                    {/* Features Grid */}
                    <motion.div variants={itemVariants} className="space-y-4">
                        <h3 className="text-lg font-black text-[var(--card-text)] px-2 mt-8 mb-4">
                            {isEnglish ? 'App Sections & Benefits' : 'أقسام التطبيق وفوائدها'}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {appFeatures.map((feature, i) => (
                                <div key={i} className="p-6 bg-[var(--card-bg)] rounded-3xl border border-[var(--card-border)] shadow-sm hover:shadow-md transition-shadow group flex flex-col items-start text-start">
                                    <div className="w-12 h-12 rounded-2xl bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)] border border-gray-100 dark:border-zinc-700 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-500/10 transition-all duration-300">
                                        <feature.icon className="w-6 h-6 text-gray-600 dark:text-zinc-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors" />
                                    </div>
                                    <h4 className="text-lg font-black text-[var(--card-text)] mb-2">{feature.title}</h4>
                                    <p className="text-xs font-semibold text-[var(--card-text-muted)] leading-relaxed">{feature.desc}</p>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Strict Terms and Conditions */}
                    <motion.div variants={itemVariants} className="mt-8 flex flex-col gap-4">
                        {/* Terms */}
                        <div className="flex flex-col">
                            <button 
                                onClick={() => toggleSection('terms')}
                                className="w-full flex items-center justify-between p-6 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-[32px] text-start"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-900/50 flex items-center justify-center text-rose-600 dark:text-rose-400">
                                        <Scale size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black text-rose-900 dark:text-rose-400 font-amiri">
                                            {isEnglish ? 'Strict Terms & Conditions' : 'الشروط والأحكام الصارمة'}
                                        </h3>
                                        <p className="text-[10px] uppercase font-bold tracking-widest text-rose-600/70 dark:text-rose-400/70 mt-1">
                                            {isEnglish ? 'Exceptional Intellectual Property Rights' : 'حقوق الملكية الفكرية الاستثنائية'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-center">
                                    {isEnglish ? (
                                        <ChevronRight className={`w-5 h-5 text-rose-500 transition-transform duration-300 ${activeSection === 'terms' ? 'rotate-90' : ''}`} />
                                    ) : (
                                        <ChevronRight className={`w-5 h-5 text-rose-500 transition-transform duration-300 ${activeSection === 'terms' ? '-rotate-90' : 'rotate-180'}`} />
                                    )}
                                </div>
                            </button>

                            <AnimatePresence>
                                {activeSection === 'terms' && (
                                    <motion.div 
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="p-6 md:p-8 mt-3 bg-[var(--card-bg)] border border-rose-100 dark:border-rose-900/30 rounded-[32px] shadow-sm space-y-6 text-start">
                                            
                                            <div className="flex items-start gap-3">
                                                <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-1" />
                                                <div>
                                                    <h4 className="text-sm font-black text-[var(--card-text)] mb-2">
                                                        {isEnglish ? '1. Intellectual Property' : '١. حقوق الملكية الفكرية'}
                                                    </h4>
                                                    <p className="text-xs text-gray-600 dark:text-zinc-400 leading-relaxed font-semibold">
                                                        {isEnglish 
                                                            ? 'This application (Ajar), including source code, designs, UI/UX, icons, and visual identity, is the exclusive intellectual property of the developer "Abdullah Ahmed Abushakir". Copying, imitating, reverse engineering, or using any part of the code or design for similar apps or any commercial/non-commercial purpose is strictly prohibited.'
                                                            : 'هذا التطبيق (آجر) شامل الصفر البرمجي (Source Code)، التصاميم، واجهة المستخدم (UI/UX)، الأيقونات، والهوية البصرية، هو ملكية فكرية حصرية للمطور "عبدالله احمد أبوشكير". يُحظر منعاً باتاً نسخ، تقليد، إعادة هندسة (Reverse Engineering)، أو استخدام أي جزء من الكود البرمجي أو التصميم لإنشاء تطبيقات مشابهة أو لأي غرض تجاري أو غير تجاري.'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-3">
                                                <Copyright className="w-5 h-5 text-rose-500 shrink-0 mt-1" />
                                                <div>
                                                    <h4 className="text-sm font-black text-[var(--card-text)] mb-2">
                                                        {isEnglish ? '2. Strictly Prohibited Theft & Adaptation' : '٢. المنع القطعي للسرقة والاقتباس'}
                                                    </h4>
                                                    <p className="text-xs text-gray-600 dark:text-zinc-400 leading-relaxed font-semibold">
                                                        {isEnglish
                                                            ? 'It is strictly forbidden to republish the application under a different name, or adapt its source code locally. Any violation of these rights subjects the violator to direct legal prosecution under international copyright protection laws, as well as accountability before Allah Almighty on the Day of Judgment.'
                                                            : 'لا يُسمح بأي شكل من الأشكال إعادة نشر التطبيق تحت اسم مختلف، أو اقتباس شفرته المصدرية وتعديلها محلياً. أي انتهاك لهذه الحقوق يعرض صاحبه للملاحقة القانونية المباشرة تحت قوانين حماية حقوق المؤلف الدولية، بالإضافة للخصومة أمام الله سبحانه وتعالى في يوم الحساب والمطالبة بالحق الأدبي والمادي.'}
                                                    </p>
                                                </div>
                                            </div>
                                            
                                            <div className="flex items-start gap-3">
                                                <Shield className="w-5 h-5 text-emerald-500 shrink-0 mt-1" />
                                                <div>
                                                    <h4 className="text-sm font-black text-[var(--card-text)] mb-2">
                                                        {isEnglish ? '3. Fair Use' : '٣. الاستخدام العادل'}
                                                    </h4>
                                                    <p className="text-xs text-gray-600 dark:text-zinc-400 leading-relaxed font-semibold">
                                                        {isEnglish
                                                            ? 'Ajar is offered as a digital endowment and assistant for Muslims. You are allowed to use the application as-is on official platforms and encouraged to share it for reward, but developer rights remain reserved.'
                                                            : 'تطبيق آجر مقدم كوقف رقمي ومساعد للمسلمين. يُسمح باستخدام التطبيق كما هو عبر المنصات الرسمية، ويُشجع على مشاركته مع الآخرين ليكتب الأجر، ولكن الحقوق البرمجية تظل محفوظة.'}
                                                    </p>
                                                </div>
                                            </div>

                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Privacy Policy */}
                        <div className="flex flex-col">
                            <button 
                                onClick={() => toggleSection('privacy')}
                                className="w-full flex items-center justify-between p-6 bg-sky-50 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/30 rounded-[32px] text-start"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-900/50 flex items-center justify-center text-sky-600 dark:text-sky-400">
                                        <Lock size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black text-sky-900 dark:text-sky-400 font-amiri">
                                            {isEnglish ? 'Privacy Policy' : 'سياسة الخصوصية'}
                                        </h3>
                                        <p className="text-[10px] uppercase font-bold tracking-widest text-sky-600/70 dark:text-sky-400/70 mt-1">
                                            {isEnglish ? 'Data Protection & Security' : 'حماية البيانات والأمان'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-center">
                                    {isEnglish ? (
                                        <ChevronRight className={`w-5 h-5 text-sky-500 transition-transform duration-300 ${activeSection === 'privacy' ? 'rotate-90' : ''}`} />
                                    ) : (
                                        <ChevronRight className={`w-5 h-5 text-sky-500 transition-transform duration-300 ${activeSection === 'privacy' ? '-rotate-90' : 'rotate-180'}`} />
                                    )}
                                </div>
                            </button>

                            <AnimatePresence>
                                {activeSection === 'privacy' && (
                                    <motion.div 
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="p-6 md:p-8 mt-3 bg-[var(--card-bg)] border border-sky-100 dark:border-sky-900/30 rounded-[32px] shadow-sm space-y-6 text-start">
                                            
                                            <div className="flex items-start gap-3">
                                                <ShieldCheck className="w-5 h-5 text-sky-500 shrink-0 mt-1" />
                                                <div>
                                                    <h4 className="text-sm font-black text-[var(--card-text)] mb-2">
                                                        {isEnglish ? 'Security & Storage of Your Data' : 'أمان بياناتك وتخزينها'}
                                                    </h4>
                                                    <p className="text-xs text-gray-600 dark:text-zinc-400 leading-relaxed font-semibold">
                                                        {isEnglish
                                                            ? 'Ajar respects your privacy to the absolute maximum. All your personal data, settings, tasbih counts, and Quran progress are stored locally (Local Storage) on your own device. We do not send, store, or share any data whatsoever on external servers.'
                                                            : 'تطبيق "آجر" يحترم خصوصيتك لأقصى درجة. يتم تخزين كافة بياناتك الشخصية، وإعداداتك، وسجلات التسبيح، والورد القرآني محلياً (Local Storage) على جهازك الخاص. نحن لا نرسل، ولا نخزن، ولا نشارك أي بيانات أيا كانت على خوادم خارجية.'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-3">
                                                <Globe className="w-5 h-5 text-sky-500 shrink-0 mt-1" />
                                                <div>
                                                    <h4 className="text-sm font-black text-[var(--card-text)] mb-2">
                                                        {isEnglish ? 'Internet Connection' : 'الاتصال بالإنترنت'}
                                                    </h4>
                                                    <p className="text-xs text-gray-600 dark:text-zinc-400 leading-relaxed font-semibold">
                                                        {isEnglish
                                                            ? 'The app does not require a constant internet connection, except to retrieve prayer times based on your geographical location when updated. Your location is never tracked or stored afterward.'
                                                            : 'لا يحتاج التطبيق إلى اتصال دائم بالإنترنت إلا لجلب أوقات الصلاة بناءً على موقعك الجغرافي عند تحديثه. لا يتم تتبع موقعك أو تخزينه إطلاقاً بعد ذلك.'}
                                                    </p>
                                                </div>
                                            </div>
                                            
                                            <div className="flex items-start gap-3">
                                                <Fingerprint className="w-5 h-5 text-emerald-500 shrink-0 mt-1" />
                                                <div>
                                                    <h4 className="text-sm font-black text-[var(--card-text)] mb-2">
                                                        {isEnglish ? 'No Ads & No Data Selling' : 'بدون إعلانات ومبيعات بيانات'}
                                                    </h4>
                                                    <p className="text-xs text-gray-600 dark:text-zinc-400 leading-relaxed font-semibold">
                                                        {isEnglish
                                                            ? 'The application is entirely free of advertisements and tracking cookies, and we never sell or trade user data with any third party under any circumstances.'
                                                            : 'التطبيق خالي تماماً من الإعلانات وملفات تعريف الارتباط (Cookies) التتبعية، ولا نبيع أو نتاجر ببيانات المستخدمين مع أي طرف ثالث تحت أي ظرف.'}
                                                    </p>
                                                </div>
                                            </div>

                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>

                    {/* Links */}
                    <motion.div variants={itemVariants} className="pt-4 flex flex-col gap-3">
                        <button className="w-full relative overflow-hidden bg-[var(--card-bg)] border border-[var(--card-border)] shadow-sm rounded-2xl p-5 flex items-center justify-between hover:border-emerald-500/30 transition-all group">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)] flex items-center justify-center text-gray-400 group-hover:text-emerald-500 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-500/10 transition-colors">
                                    <Globe size={20} />
                                </div>
                                <div className="text-start">
                                    <h4 className="text-sm font-black text-[var(--card-text)]">
                                        {isEnglish ? 'Official Website' : 'الموقع الرسمي'}
                                    </h4>
                                    <p className="text-[10px] text-[var(--card-text-muted)] mt-0.5">ajar-app.com</p>
                                </div>
                            </div>
                            {isEnglish ? <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-emerald-500 transition-colors" /> : <ChevronLeft className="w-5 h-5 text-gray-400 group-hover:text-emerald-500 transition-colors" />}
                        </button>
                        
                        <button className="w-full relative overflow-hidden bg-[var(--card-bg)] border border-[var(--card-border)] shadow-sm rounded-2xl p-5 flex items-center justify-between hover:border-emerald-500/30 transition-all group">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)] flex items-center justify-center text-gray-400 group-hover:text-amber-500 group-hover:bg-amber-50 dark:group-hover:bg-amber-500/10 transition-colors">
                                    <Star size={20} />
                                </div>
                                <div className="text-start">
                                    <h4 className="text-sm font-black text-[var(--card-text)]">
                                        {isEnglish ? 'Rate the App' : 'تقييم التطبيق'}
                                    </h4>
                                    <p className="text-[10px] text-[var(--card-text-muted)] mt-0.5">
                                        {isEnglish ? 'Support us with a 5-star rating' : 'ادعمنا بتقييم 5 نجوم'}
                                    </p>
                                </div>
                            </div>
                            {isEnglish ? <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-amber-500 transition-colors" /> : <ChevronLeft className="w-5 h-5 text-gray-400 group-hover:text-amber-500 transition-colors" />}
                        </button>
                    </motion.div>
                    
                    {/* Footer Art */}
                    <motion.div variants={itemVariants} className="pt-12 pb-8 flex flex-col items-center justify-center opacity-60">
                        <Heart className="w-5 h-5 text-emerald-500 mb-3" fill="currentColor" />
                        <span className="text-[11px] font-black text-[var(--card-text-muted)]">
                            {isEnglish ? 'Made with love for the sake of Allah' : 'صنع بحب في سبيل الله'}
                        </span>
                    </motion.div>
                </motion.div>
                <BackButton onClick={onBack} />
            </div>
        </div>
    );
};

export default AboutTab;
