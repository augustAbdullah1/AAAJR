import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Compass, Heart, Droplets, BookOpen, CheckCircle2, 
    Plus, Trash2, History, FileText, Check, RotateCcw, Sparkles, 
    Calendar, ClipboardCheck, Volume2, VolumeX, Copy, Share2, 
    HelpCircle, ChevronDown, ChevronUp, Search, Info, ExternalLink
} from 'lucide-react';
import { UnifiedHeader } from '../ui/UnifiedHeader';
import { logActivity } from '../../services/activityService';
import { toArabicNumerals } from '../../translations';
import type { Profile, Settings } from '../../types';

interface IstikharaTabProps {
    onBack: () => void;
    settings?: Settings;
    profile?: Profile;
    setProfile?: React.Dispatch<React.SetStateAction<Profile>>;
}

interface IstikharaLog {
    id: string;
    topic: string;
    category: 'work' | 'marriage' | 'travel' | 'study' | 'general';
    date: string;
    status: 'pending' | 'facilitated' | 'diverted';
    feeling: string;
}

const CATEGORY_NAMES: Record<string, { label: string; icon: string; color: string }> = {
    work: { label: 'العمل والوظيفة', icon: '💼', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
    marriage: { label: 'الزواج والاستقرار', icon: '💍', color: 'text-pink-400 bg-pink-500/10 border-pink-500/20' },
    travel: { label: 'السفر والترحال', icon: '✈️', color: 'text-sky-400 bg-sky-500/10 border-sky-500/20' },
    study: { label: 'الدراسة والتعليم', icon: '🎓', color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
    general: { label: 'أمرٌ عام ومهم', icon: '🌿', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' }
};

const ISTIKHARA_FAQS = [
    {
        q: 'هل يُشترط أن أرى رؤيا أو مناماً بعد الاستخارة؟',
        a: 'لا يُشترط رؤية أي منام بعد الاستخارة. العبرة هي بتيسير الأمر أو صرفه وتسهيل الأسباب الموصلة إليه برضا واطمئنان القلب.'
    },
    {
        q: 'متى يقال دعاء الاستخارة؟',
        a: 'الأفضل والأصح عند جمهور العلماء قراءة الدعاء بعد التسليم من صلاة الركعتين النافلة بتركيز ورفع اليدين.'
    },
    {
        q: 'هل يجوز تكرار صلاة الاستخارة؟',
        a: 'نعم، يُشرع تكرار الاستخارة مرتين وثلاثاً وأكثر حتى يتبين لك وجه الصواب وينشرح صدرك لأحد الخيارين.'
    },
    {
        q: 'ماذا أقرأ في ركعتي الاستخارة؟',
        a: 'يُستحب قراءة سورة (الكافرون) في الركعة الأولى بعد الفاتحة، وسورة (الإخلاص) في الركعة الثانية.'
    }
];

export const IstikharaTab: React.FC<IstikharaTabProps> = ({ onBack, profile, setProfile }) => {
    // Interactive Steps checklist state
    const [checkedSteps, setCheckedSteps] = useState<boolean[]>([false, false, false, false, false, false]);
    
    // Custom decision intention
    const [customIntention, setCustomIntention] = useState('');
    const [isSpeakingDua, setIsSpeakingDua] = useState(false);

    // Navigation Sub-tab
    const [activeSection, setActiveSection] = useState<'guide' | 'dua' | 'logs' | 'faq'>('dua');

    // Logs state
    const [logs, setLogs] = useState<IstikharaLog[]>(() => {
        try {
            return JSON.parse(localStorage.getItem('ajar_istikhara_logs') || '[]');
        } catch {
            return [];
        }
    });

    // Form inputs for logging
    const [newTopic, setNewTopic] = useState('');
    const [newCategory, setNewCategory] = useState<'work' | 'marriage' | 'travel' | 'study' | 'general'>('general');
    const [newFeeling, setNewFeeling] = useState('انشراح صدر وتوكل تام');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [expandedFaqIndex, setExpandedFaqIndex] = useState<number | null>(null);

    // Toast feedback
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(null), 3000);
    };

    useEffect(() => {
        localStorage.setItem('ajar_istikhara_logs', JSON.stringify(logs));
    }, [logs]);

    useEffect(() => {
        logActivity(profile, setProfile, {
            type: 'dua',
            target: 'دليل الاستخارة',
            detail: 'استعرض دليل ودعاء صلاة الاستخارة التفاعلي'
        });

        return () => {
            if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    const steps = [
        {
            icon: Droplets,
            title: 'إحسان الوضوء والطهارة',
            desc: 'توضأ بتؤدة وإسباغ كوضوئك للصلاة المعتادة تماماً.',
            color: 'text-sky-400 border-sky-500/20 bg-sky-500/5'
        },
        {
            icon: Heart,
            title: 'استحضار النية بالقلب',
            desc: 'انوِ صلاة ركعتين نافلة بقصد تفويض الأمر والاستخارة لله تبارك وتعالى.',
            color: 'text-rose-400 border-rose-500/20 bg-rose-500/5'
        },
        {
            icon: Compass,
            title: 'صلاة ركعتين نافلة',
            desc: 'صلِّ ركعتين كاملتين. يُسَن قراءة (الكافرون) في الركعة الأولى، و(الإخلاص) في الركعة الثانية.',
            color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5'
        },
        {
            icon: BookOpen,
            title: 'الافتتاح بالثناء والصلاة على النبي',
            desc: 'بعد التسليم، ارفع يديك وأثنِ على الله تبارك وتعالى وصلِّ على النبي ﷺ.',
            color: 'text-amber-400 border-amber-500/20 bg-amber-500/5'
        },
        {
            icon: Sparkles,
            title: 'قراءة دعاء الاستخارة وتسمية الأمر',
            desc: 'اقرأ الدعاء وعند جملة (هَذَا الأَمْرَ) سَمِّ حاجتك بوضوح وصدق لجوء.',
            color: 'text-pink-400 border-pink-500/20 bg-pink-500/5'
        },
        {
            icon: CheckCircle2,
            title: 'التفويض والرضا بجميع القدر',
            desc: 'امضِ متوكلاً؛ فإن تيسر فالخير فيه، وإن انصرف فاعلم أنه اللطف الصرف الأتم.',
            color: 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5'
        }
    ];

    const completedCount = checkedSteps.filter(Boolean).length;

    const toggleStep = (idx: number) => {
        const next = [...checkedSteps];
        next[idx] = !next[idx];
        setCheckedSteps(next);
        
        if (next[idx]) {
            showToast("الحمد لله، تم إتمام الخطوة بنجاح!");
            if ('vibrate' in navigator) navigator.vibrate(15);
        }
    };

    const resetSteps = () => {
        setCheckedSteps([false, false, false, false, false, false]);
        showToast("تمت إعادة تصفير الخطوات والبدء من جديد.");
    };

    const handleSpeechToggle = () => {
        if (!('speechSynthesis' in window)) {
            showToast("خاصية القراءة الصوتية غير مدعومة في متصفحك.");
            return;
        }

        if (isSpeakingDua) {
            window.speechSynthesis.cancel();
            setIsSpeakingDua(false);
            return;
        }

        const intentionText = customIntention.trim() ? customIntention.trim() : 'هذا الأمر';
        const fullDuaText = `اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ العَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلاَ أَقْدِرُ، وَتَعْلَمُ وَلاَ أَعْلَمُ، وَأَنْتَ عَلاَّمُ الغُيُوبِ. اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ ${intentionText} خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي، فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ. وَإِنْ كُنْتَ تَعْلَمُ أَنَّ ${intentionText} شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي، فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِيَ الخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ.`;

        const utterance = new SpeechSynthesisUtterance(fullDuaText);
        utterance.lang = 'ar-SA';
        utterance.rate = 0.85;
        
        utterance.onend = () => setIsSpeakingDua(false);
        utterance.onerror = () => setIsSpeakingDua(false);

        speechRef.current = utterance;
        setIsSpeakingDua(true);
        window.speechSynthesis.speak(utterance);
    };

    const handleCopyDua = () => {
        const intentionText = customIntention.trim() ? `(${customIntention.trim()})` : 'هَذَا الأَمْرَ';
        const duaText = `اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ العَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلاَ أَقْدِرُ، وَتَعْلَمُ وَلاَ أَعْلَمُ، وَأَنْتَ عَلاَّمُ الغُيُوبِ.

اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ ${intentionText} خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي - أَوْ قَالَ: عَاجِلِ أَمْرِي وَآجِلِهِ - فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ.

وَإِنْ كُنْتَ تَعْلَمُ أَنَّ ${intentionText} شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي - أَوْ قَالَ: فِي عَاجِلِ أَمْرِي وَآجِلِهِ - فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِيَ الخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ.

(منقول من تطبيق آجر - دليل الاستخارة التفاعلي)`;

        if (navigator.clipboard) {
            navigator.clipboard.writeText(duaText);
            showToast("تم نسخ دعاء الاستخارة كاملاً إلى الحافظة!");
            if ('vibrate' in navigator) navigator.vibrate(10);
        }
    };

    const handleAddLog = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTopic.trim()) {
            showToast("يرجى كتابة موضوع الاستخارة");
            return;
        }

        const newLog: IstikharaLog = {
            id: Date.now().toString(),
            topic: newTopic.trim(),
            category: newCategory,
            date: new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' }),
            status: 'pending',
            feeling: newFeeling
        };

        setLogs(prev => [newLog, ...prev]);
        setNewTopic('');
        setIsFormOpen(false);
        showToast("تم تسجيل موضوع الاستخارة بنجاح في السجل.");

        logActivity(profile, setProfile, {
            type: 'dua',
            target: 'سجل الاستخارة',
            detail: `أضاف استخارة جديدة حول: ${newTopic}`
        });
    };

    const handleUpdateStatus = (id: string, nextStatus: 'pending' | 'facilitated' | 'diverted') => {
        setLogs(prev => prev.map(l => l.id === id ? { ...l, status: nextStatus } : l));
        
        const statusPhrases = {
            pending: 'معلقة والمتابعة مستمرة',
            facilitated: 'تيسرت بفضل الله ورحمته',
            diverted: 'انصرفت وتيسر بديل خير'
        };
        showToast(`تم تحديث الحالة: ${statusPhrases[nextStatus]}`);
    };

    const handleDeleteLog = (id: string) => {
        setLogs(prev => prev.filter(l => l.id !== id));
        showToast("تمت إزالة الاستخارة من السجل.");
    };

    const formattedIntentionDisplay = customIntention.trim() 
        ? customIntention.trim() 
        : 'هَذَا الأَمْرَ';

    return (
        <div id="istikhara-tab" className="flex flex-col h-full overflow-y-auto custom-scroll w-full bg-transparent text-white relative font-sans select-none pb-32">
            <div className="pt-3 w-full z-20 relative px-3.5 sm:px-5 max-w-xl mx-auto">
                <UnifiedHeader 
                    title="صلاة الاستخارة" 
                    subtitle="الدليل الشرعي الشامل ودعاء تفويض الأمر لله" 
                    icon={<Compass className="w-5 h-5 text-pink-400" />} 
                    color="#ec4899" 
                    onBack={onBack}
                />
            </div>

            {/* Ambient Backdrops */}
            <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                <div className="absolute top-0 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-[140px]" />
                <div className="absolute top-1/2 left-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-[120px]" />
            </div>

            {/* Floating Toast Notification */}
            <AnimatePresence>
                {toastMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -15, scale: 0.95 }}
                        className="fixed top-6 left-6 right-6 z-[250] flex justify-center pointer-events-none"
                    >
                        <div className="pointer-events-auto bg-[#16181f]/95 border border-pink-500/30 backdrop-blur-xl shadow-2xl px-5 py-3 rounded-2xl flex items-center gap-2 max-w-md text-center">
                            <Sparkles className="w-4 h-4 text-pink-400 shrink-0" />
                            <p className="text-xs font-bold text-pink-200 leading-snug">{toastMessage}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Navigation Tabs */}
            <div className="px-3.5 sm:px-5 relative z-10 max-w-xl mx-auto w-full mt-3">
                <div className="grid grid-cols-4 gap-1.5 p-1 bg-[#16181f] border border-white/[0.08] rounded-2xl mb-4">
                    {[
                        { id: 'dua', label: 'الدعاء', icon: Sparkles },
                        { id: 'guide', label: 'الخطوات', icon: ClipboardCheck },
                        { id: 'logs', label: `سجلي (${logs.length})`, icon: History },
                        { id: 'faq', label: 'أحكام', icon: HelpCircle }
                    ].map((tab) => {
                        const Icon = tab.icon;
                        const isSelected = activeSection === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveSection(tab.id as any)}
                                className={`py-2 px-1 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 border ${
                                    isSelected 
                                        ? 'bg-pink-600 text-white border-pink-400 shadow-sm scale-98' 
                                        : 'text-zinc-400 hover:text-white border-transparent hover:bg-white/[0.04]'
                                }`}
                            >
                                <Icon size={15} />
                                <span className="text-[11px]">{tab.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* 1. DUA SECTION */}
                {activeSection === 'dua' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                        
                        {/* Intention Personalizer Input */}
                        <div className="p-4 rounded-2xl bg-[#16181f] border border-pink-500/20 relative overflow-hidden shadow-xs">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <Sparkles size={16} className="text-pink-400" />
                                    <span className="text-xs font-bold text-pink-300">خصص موضوع استخارتك مباشرة</span>
                                </div>
                                <span className="text-[10px] bg-pink-500/10 text-pink-400 px-2 py-0.5 rounded-full border border-pink-500/20 font-bold">
                                    تفاعلي
                                </span>
                            </div>
                            <p className="text-[11px] text-zinc-400 mb-2.5">
                                اكتب أمرك هنا (مثال: السفر إلى مكة، قبول وظيفة دبي، شراء سيارة) ليدرج تلقائياً داخل النص الشريف:
                            </p>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={customIntention}
                                    onChange={(e) => setCustomIntention(e.target.value)}
                                    placeholder="اكتب اسم القرار أو الموضوع هنا..."
                                    className="w-full bg-[#0a0c10] border border-white/[0.1] focus:border-pink-500/50 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 font-bold outline-none transition-all"
                                />
                                {customIntention && (
                                    <button 
                                        onClick={() => setCustomIntention('')} 
                                        className="absolute left-2.5 top-2.5 text-xs bg-white/10 text-zinc-400 hover:text-white px-2 py-0.5 rounded-lg"
                                    >
                                        تصفير
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Interactive Dua Card */}
                        <div className="p-5 sm:p-6 rounded-3xl bg-[#16181f] border border-white/[0.1] shadow-lg relative overflow-hidden">
                            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 mb-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-xl bg-pink-500/15 border border-pink-500/30 flex items-center justify-center text-pink-400">
                                        <BookOpen size={16} />
                                    </div>
                                    <span className="text-sm font-bold text-white font-amiri">دعاء الاستخارة الشريف</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        onClick={handleSpeechToggle}
                                        className={`p-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                                            isSpeakingDua 
                                                ? 'bg-pink-600 text-white border-pink-400 animate-pulse' 
                                                : 'bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:text-white hover:bg-white/[0.08]'
                                        }`}
                                        title="استماع للدعاء"
                                    >
                                        {isSpeakingDua ? <VolumeX size={15} /> : <Volume2 size={15} />}
                                        <span>{isSpeakingDua ? 'إيقاف' : 'استماع'}</span>
                                    </button>
                                    <button
                                        onClick={handleCopyDua}
                                        className="p-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-300 hover:text-white hover:bg-white/[0.08] text-xs font-bold transition-all flex items-center gap-1.5"
                                        title="نسخ النص"
                                    >
                                        <Copy size={15} />
                                        <span>نسخ</span>
                                    </button>
                                </div>
                            </div>

                            {/* Main Arabic Text */}
                            <div className="space-y-4 text-right font-amiri text-lg sm:text-xl leading-[2.2] text-zinc-100 select-text">
                                <p>
                                    «اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ العَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلاَ أَقْدِرُ، وَتَعْلَمُ وَلاَ أَعْلَمُ، وَأَنْتَ عَلاَّمُ الغُيُوبِ.
                                </p>
                                <p className="bg-pink-500/10 border border-pink-500/20 p-3.5 rounded-2xl">
                                    اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ{' '}
                                    <span className="text-amber-300 font-black underline decoration-amber-400/60 decoration-2 underline-offset-4 bg-amber-500/20 px-2 py-0.5 rounded-lg">
                                        [{formattedIntentionDisplay}]
                                    </span>{' '}
                                    خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي - أَوْ قَالَ: عَاجِلِ أَمْرِي وَآجِلِهِ - فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ.
                                </p>
                                <p className="bg-rose-500/10 border border-rose-500/20 p-3.5 rounded-2xl">
                                    وَإِنْ كُنْتَ تَعْلَمُ أَنَّ{' '}
                                    <span className="text-amber-300 font-black underline decoration-amber-400/60 decoration-2 underline-offset-4 bg-amber-500/20 px-2 py-0.5 rounded-lg">
                                        [{formattedIntentionDisplay}]
                                    </span>{' '}
                                    شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي - أَوْ قَالَ: فِي عَاجِلِ أَمْرِي وَآجِلِهِ - فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِيَ الخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ.»
                                </p>
                            </div>

                            <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs text-zinc-400">
                                <span>المصدر: صحيح البخاري (١١٦٦)</span>
                                <span className="text-pink-400 font-bold">رواه جابر بن عبد الله رضي الله عنهما</span>
                            </div>
                        </div>

                    </motion.div>
                )}

                {/* 2. GUIDE STEPS CHECKLIST */}
                {activeSection === 'guide' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                        
                        {/* Progress Tracker Card */}
                        <div className="p-4 rounded-2xl bg-[#16181f] border border-white/[0.08] shadow-xs">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-white font-sans">مراقب تقدم صلاة الاستخارة</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-pink-400 font-mono">
                                        {completedCount} من {steps.length} مكتمل
                                    </span>
                                    {completedCount > 0 && (
                                        <button onClick={resetSteps} className="text-[10px] text-zinc-400 hover:text-white bg-white/5 px-2 py-0.5 rounded-md">
                                            إعادة تصفير
                                        </button>
                                    )}
                                </div>
                            </div>
                            <div className="h-2 bg-white/10 rounded-full overflow-hidden w-full">
                                <div 
                                    className="h-full bg-gradient-to-r from-pink-500 to-rose-400 transition-all duration-500 ease-out"
                                    style={{ width: `${(completedCount / steps.length) * 100}%` }}
                                />
                            </div>
                        </div>

                        {/* Step Items List */}
                        <div className="space-y-2.5">
                            {steps.map((st, idx) => {
                                const Icon = st.icon;
                                const isChecked = checkedSteps[idx];
                                return (
                                    <motion.div
                                        key={idx}
                                        onClick={() => toggleStep(idx)}
                                        className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                                            isChecked 
                                                ? 'bg-pink-500/10 border-pink-500/30' 
                                                : 'bg-[#16181f] border-white/[0.08] hover:border-white/20'
                                        }`}
                                    >
                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border mt-0.5 ${st.color}`}>
                                            {isChecked ? <Check size={18} className="text-pink-400" /> : <Icon size={18} />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between">
                                                <h4 className={`text-xs sm:text-sm font-bold font-sans ${isChecked ? 'text-pink-300 line-through opacity-80' : 'text-white'}`}>
                                                    {toArabicNumerals(idx + 1)}. {st.title}
                                                </h4>
                                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${isChecked ? 'bg-pink-500/20 text-pink-300' : 'bg-white/5 text-zinc-400'}`}>
                                                    {isChecked ? 'تمت' : 'خطوة'}
                                                </span>
                                            </div>
                                            <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed font-sans">
                                                {st.desc}
                                            </p>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}

                {/* 3. LOGS JOURNAL SECTION */}
                {activeSection === 'logs' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                        
                        {/* New Entry Button Header */}
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-bold text-white font-sans">سجل الاستخارات والمحفوظات</h3>
                                <p className="text-[11px] text-zinc-400 font-sans">تتبع الموضوعات والنتائج بمرور الوقت</p>
                            </div>
                            <button
                                onClick={() => setIsFormOpen(!isFormOpen)}
                                className="px-3.5 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                            >
                                <Plus size={15} />
                                <span>استخارة جديدة</span>
                            </button>
                        </div>

                        {/* Form Modal / Collapsible */}
                        {isFormOpen && (
                            <motion.form 
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                onSubmit={handleAddLog}
                                className="p-4 rounded-2xl bg-[#16181f] border border-pink-500/30 space-y-3"
                            >
                                <h4 className="text-xs font-bold text-pink-300">تسجيل استخارة جديدة</h4>
                                <div>
                                    <label className="text-[11px] text-zinc-400 font-bold mb-1 block">موضوع الاستخارة أو القرار</label>
                                    <input 
                                        type="text"
                                        value={newTopic}
                                        onChange={(e) => setNewTopic(e.target.value)}
                                        placeholder="مثال: الانتقال للوظيفة الجديدة..."
                                        className="w-full bg-[#0a0c10] border border-white/10 focus:border-pink-500/50 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 outline-none font-bold"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="text-[11px] text-zinc-400 font-bold mb-1 block">التصنيف</label>
                                        <select
                                            value={newCategory}
                                            onChange={(e) => setNewCategory(e.target.value as any)}
                                            className="w-full bg-[#0a0c10] border border-white/10 rounded-xl px-2.5 py-2 text-xs text-white font-bold outline-none"
                                        >
                                            {Object.entries(CATEGORY_NAMES).map(([k, v]) => (
                                                <option key={k} value={k}>{v.icon} {v.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[11px] text-zinc-400 font-bold mb-1 block">شعور القلب البداية</label>
                                        <input 
                                            type="text"
                                            value={newFeeling}
                                            onChange={(e) => setNewFeeling(e.target.value)}
                                            className="w-full bg-[#0a0c10] border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold outline-none"
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end gap-2 pt-2">
                                    <button 
                                        type="button" 
                                        onClick={() => setIsFormOpen(false)} 
                                        className="px-3 py-1.5 rounded-xl bg-white/5 text-zinc-400 text-xs font-bold"
                                    >
                                        إلغاء
                                    </button>
                                    <button 
                                        type="submit" 
                                        className="px-4 py-1.5 rounded-xl bg-pink-600 text-white text-xs font-bold"
                                    >
                                        حفظ الاستخارة
                                    </button>
                                </div>
                            </motion.form>
                        )}

                        {/* Logs List */}
                        {logs.length === 0 ? (
                            <div className="p-8 rounded-2xl bg-[#16181f] border border-white/[0.08] text-center space-y-2">
                                <History size={32} className="text-zinc-600 mx-auto" />
                                <p className="text-xs text-zinc-400 font-bold">لا توجد استخارات مسجلة لديك حالياً</p>
                                <p className="text-[11px] text-zinc-500">سجل القرارات الهامة لتبقي على دراية بنتائج التفويض الرباني</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {logs.map((logItem) => {
                                    const catMeta = CATEGORY_NAMES[logItem.category] || CATEGORY_NAMES.general;
                                    return (
                                        <div key={logItem.id} className="p-4 rounded-2xl bg-[#16181f] border border-white/[0.08] space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${catMeta.color}`}>
                                                    {catMeta.icon} {catMeta.label}
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] text-zinc-500">{logItem.date}</span>
                                                    <button 
                                                        onClick={() => handleDeleteLog(logItem.id)}
                                                        className="text-zinc-500 hover:text-rose-400 p-1"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                            
                                            <h4 className="text-sm font-bold text-white font-sans">{logItem.topic}</h4>
                                            
                                            {logItem.feeling && (
                                                <p className="text-xs text-zinc-400 bg-white/[0.03] p-2 rounded-xl border border-white/[0.05]">
                                                    💬 شعور الانشراح: {logItem.feeling}
                                                </p>
                                            )}

                                            <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                                                <span className="text-[11px] text-zinc-400 font-bold">نتيجة الاستخارة:</span>
                                                <div className="flex gap-1.5">
                                                    {[
                                                        { id: 'pending', label: 'معلقة', color: 'bg-amber-500/10 text-amber-300 border-amber-500/20' },
                                                        { id: 'facilitated', label: 'تيسرت', color: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' },
                                                        { id: 'diverted', label: 'انصرفت', color: 'bg-rose-500/10 text-rose-300 border-rose-500/20' }
                                                    ].map((st) => (
                                                        <button
                                                            key={st.id}
                                                            onClick={() => handleUpdateStatus(logItem.id, st.id as any)}
                                                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                                                                logItem.status === st.id 
                                                                    ? `${st.color} scale-98 shadow-xs` 
                                                                    : 'bg-white/5 border-transparent text-zinc-500 hover:text-white'
                                                            }`}
                                                        >
                                                            {st.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                    </motion.div>
                )}

                {/* 4. FAQ SECTION */}
                {activeSection === 'faq' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                        {ISTIKHARA_FAQS.map((faq, idx) => {
                            const isExpanded = expandedFaqIndex === idx;
                            return (
                                <div key={idx} className="rounded-2xl bg-[#16181f] border border-white/[0.08] overflow-hidden">
                                    <button
                                        onClick={() => setExpandedFaqIndex(isExpanded ? null : idx)}
                                        className="w-full p-3.5 text-right flex items-center justify-between gap-2 hover:bg-white/[0.02]"
                                    >
                                        <div className="flex items-center gap-2">
                                            <HelpCircle size={16} className="text-pink-400 shrink-0" />
                                            <span className="text-xs sm:text-sm font-bold text-white font-sans">{faq.q}</span>
                                        </div>
                                        {isExpanded ? <ChevronUp size={16} className="text-zinc-400" /> : <ChevronDown size={16} className="text-zinc-400" />}
                                    </button>
                                    {isExpanded && (
                                        <div className="px-3.5 pb-3.5 pt-1 text-xs text-zinc-300 leading-relaxed border-t border-white/[0.06] font-sans">
                                            {faq.a}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </motion.div>
                )}

            </div>
        </div>
    );
};

export default IstikharaTab;
