import BackButton from '../ui/BackButton';
import { UnifiedHeader } from '../ui/UnifiedHeader';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    ChevronRight, Compass, Heart, Droplets, BookOpen, CheckCircle2, 
    Plus, Trash2, History, FileText, Check, RotateCcw, Sparkles, Calendar, ClipboardCheck, ArrowLeftRight
} from 'lucide-react';
import { logActivity } from '../../services/activityService';
import { toArabicNumerals } from '../../translations';
import type { Profile } from '../../types';

interface IstikharaTabProps {
    onBack: () => void;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
}

interface IstikharaLog {
    id: string;
    topic: string;
    category: 'work' | 'marriage' | 'travel' | 'study' | 'general';
    date: string;
    status: 'pending' | 'facilitated' | 'diverted';
    feeling: string;
}

const CATEGORY_NAMES: Record<string, string> = {
    work: 'العمل والوظيفة 💼',
    marriage: 'الزواج والاستقرار 💍',
    travel: 'السفر والترحال ✈️',
    study: 'الدراسة والتعليم 🎓',
    general: 'أمرٌ عام 🌿'
};

const IstikharaTab: React.FC<IstikharaTabProps> = ({ onBack, profile, setProfile }) => {
    // Interactive Steps checklist state
    const [checkedSteps, setCheckedSteps] = useState<boolean[]>([false, false, false, false, false]);
    
    // Live custom intention text
    const [customIntention, setCustomIntention] = useState('');
    const [isCustomizerActive, setIsCustomizerActive] = useState(false);

    // Logs list
    const [logs, setLogs] = useState<IstikharaLog[]>(() => {
        try {
            return JSON.parse(localStorage.getItem('ajar_istikhara_logs') || '[]');
        } catch {
            return [];
        }
    });

    // Form inputs
    const [newTopic, setNewTopic] = useState('');
    const [newCategory, setNewCategory] = useState<'work' | 'marriage' | 'travel' | 'study' | 'general'>('general');
    const [newFeeling, setNewFeeling] = useState('انشراح صدر وراحة');
    const [isFormOpen, setIsFormOpen] = useState(false);

    // Toast feedback
    const [toastMessage, setToastMessage] = useState<string | null>(null);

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
            detail: 'اطلع على دليل ودعاء صلاة الاستخارة التفاعلي'
        });
    }, []);

    const steps = [
        {
            icon: Droplets,
            title: 'إحسان الوضوء',
            desc: 'توضأ بتؤدة وإسباغ كوضوئك للصلاة المعتادة تماماً.',
            color: 'text-sky-400 border-sky-500/20 bg-sky-500/5'
        },
        {
            icon: Heart,
            title: 'إخلاص النية بالقلب',
            desc: 'انوِ صلاة ركعتين نافلة بقصد تفويض الأمر والاستخارة لله تبارك وتعالى.',
            color: 'text-rose-400 border-rose-500/20 bg-rose-500/5'
        },
        {
            icon: Compass,
            title: 'صلاة ركعتين كاملتين',
            desc: 'صلِّ ركعتين كاملتين. يُسَن قراءة (الكافرون) في الركعة الأولى، و(الإخلاص) في الركعة الثانية.',
            color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5'
        },
        {
            icon: BookOpen,
            title: 'قراءة الدعاء المستجاب',
            desc: 'بأدب وخشوع بعد تسليم الركعتين، ارفع يديك وتلو دعاء الاستخارة بقلبٍ حاضر.',
            color: 'text-amber-400 border-amber-500/20 bg-amber-500/5'
        },
        {
            icon: CheckCircle2,
            title: 'التفويض والرضا بناتج القدر',
            desc: 'امضِ متوكلاً على ربك؛ فإن تيسر فالخير تيسيره وإن تعسر فثق أنه الصرف الأتم والحمد التام.',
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
        }
    };

    const resetSteps = () => {
        setCheckedSteps([false, false, false, false, false]);
        showToast("تمت إعادة تصفير خطوات الاستخارة والبدء من جديد.");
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
        showToast("تم تسجيل موضوع استخارتك بنجاح في سجل التاريخ.");

        logActivity(profile, setProfile, {
            type: 'dua',
            target: 'سجل الاستخارة',
            detail: `أضاف استخارة جديدة حول: ${newTopic}`
        });
    };

    const handleUpdateStatus = (id: string, nextStatus: 'pending' | 'facilitated' | 'diverted') => {
        setLogs(prev => prev.map(l => l.id === id ? { ...l, status: nextStatus } : l));
        
        const statusPhrases = {
            pending: 'معلقة وتفويض مستمر',
            facilitated: 'تيسر تيسيراً طيباً مباركاً',
            diverted: 'انصرف وتيسر بديل خير'
        };
        showToast(`تم تحديث نتيجة الاستخارة: ${statusPhrases[nextStatus]}`);
    };

    const handleDeleteLog = (id: string) => {
        setLogs(prev => prev.filter(l => l.id !== id));
        showToast("تمت إزالة السجل من المحفوظات.");
    };

    return (
        <div id="istikhara-tab" className="flex flex-col h-full overflow-y-auto custom-scroll w-full bg-transparent overflow-hidden text-[var(--card-text)] relative font-sans select-none">
            <div className="pt-4 w-full z-20 relative px-2">
                <UnifiedHeader title="الاستخارة" subtitle="دليل المصلي" icon={<Compass className="w-5 h-5" />} color="#3B82F6" />
            </div>

            {/* Ambient Decorative Light Rings */}
            <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                <div className="absolute top-0 right-[-10%] w-[90vw] h-[90vw] bg-emerald-500/10 rounded-full blur-[120px] mix-blend-screen" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[80vw] h-[80vw] bg-amber-500/5 rounded-full blur-[100px] mix-blend-screen" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
            </div>

            {/* Float Toast notifications */}
            <AnimatePresence>
                {toastMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -25, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        className="absolute top-6 left-6 right-6 z-[250] flex justify-center pointer-events-none"
                    >
                        <div className="pointer-events-auto bg-[#0a0a0c]/90 border border-emerald-500/30 shadow-2xl px-5 py-3 rounded-2xl flex items-center gap-2 max-w-[90%] text-center">
                            <Sparkles className="w-4 h-4 text-emerald-400" />
                            <p className="text-xs font-bold text-emerald-200 leading-tight">{toastMessage}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Custom Header */}
            

            {/* Active Content Body */}
            <div className="px-5 py-4 pb-36 space-y-5 relative z-10">
                
                {/* Intro Card */}
                <div className="p-5 rounded-[32px] bg-[var(--card-bg)] border border-[var(--card-border)] relative overflow-hidden text-right shadow-sm">
                    <div className="absolute top-[-50px] left-[-50px] w-32 h-32 bg-emerald-500/10 rounded-full blur-[40px] pointer-events-none" />
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                            <Compass size={20} />
                        </div>
                        <h3 className="text-xl font-black font-amiri text-emerald-500 dark:text-emerald-400">ما هي الاستخارة؟</h3>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-zinc-300 leading-relaxed font-medium">
                        الاستخارة هي تسليم تام للمولى جل جلاله، وطلب الاختيار للأسهل والأوفق في حياتك عند الحيرة وصعوبة البت في القرارات المباحة (كالزواج، العمل، السفر).
                    </p>
                </div>

                {/* 1. Progress Step Tracker */}
                <div className="p-5 rounded-[32px] bg-white/70 dark:bg-zinc-900/70 backdrop-blur-2xl border border-[var(--card-border)] space-y-5 shadow-sm">
                    <div className="flex justify-between items-center text-right">
                        <span className="text-sm font-black text-emerald-500 dark:text-emerald-400 tracking-wide">مراقب تقدم خطوات الصلاة</span>
                        <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-black font-mono">
                            {completedCount}/٥ مكتمل
                        </div>
                    </div>

                    {/* Progress line */}
                    <div className="h-2.5 bg-[var(--card-border)] rounded-full overflow-hidden w-full relative">
                        <div 
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-700 ease-out"
                            style={{ width: `${(completedCount / 5) * 100}%` }}
                        />
                    </div>

                    {/* Checkbox Timeline */}
                    <div className="space-y-3 pt-2">
                        {steps.map((step, idx) => {
                            const isChecked = checkedSteps[idx];
                            return (
                                <motion.div 
                                    whileTap={{ scale: 0.98 }}
                                    key={idx}
                                    onClick={() => toggleStep(idx)}
                                    className={`p-4 rounded-2xl border flex items-center justify-between text-right cursor-pointer transition-all duration-300 ${isChecked ? 'bg-emerald-50/80 dark:bg-emerald-500/10 border-emerald-500/30 shadow-[0_4px_20px_rgba(16,185,129,0.06)]' : 'bg-[var(--card-bg)] border-[var(--card-border)] shadow-sm'}`}
                                >
                                    {/* Action Checker Button */}
                                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-300 ${isChecked ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-gray-200 dark:border-zinc-700'}`}>
                                        {isChecked && <Check size={14} className="stroke-[3]" />}
                                    </div>

                                    {/* Info text */}
                                    <div className="flex-1 pr-3 flex items-center gap-4 flex-row-reverse text-right">
                                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${step.color}`}>
                                            <step.icon size={18} />
                                        </div>
                                        <div className="min-w-0 pr-1 flex flex-col justify-center">
                                            <h4 className={`text-sm font-black transition-colors ${isChecked ? 'text-emerald-700 dark:text-emerald-300 opacity-90' : 'text-[var(--card-text)]'}`}>
                                                {step.title}
                                            </h4>
                                            <p className="text-[10px] text-[var(--card-text-muted)] leading-tight mt-0.5 line-clamp-2">{step.desc}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>

                    {completedCount > 0 && (
                        <button 
                            onClick={resetSteps}
                            className="w-full py-3 bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)]/50 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-xl text-xs font-bold text-[var(--card-text-muted)] flex items-center justify-center gap-1.5 transition-all outline-none"
                        >
                            <RotateCcw size={14} />
                            <span>إعادة البدء التفاعلي لتصلي استخارة جديدة</span>
                        </button>
                    )}
                </div>

                {/* 2. Personalized Intention customizer */}
                <div className="p-5 rounded-3xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-3xl border border-[var(--card-border)] space-y-4">
                    <div className="flex justify-between items-center">
                        <button 
                            onClick={() => setIsCustomizerActive(!isCustomizerActive)}
                            className={`px-3 py-1 rounded-full text-[9px] font-black border tracking-wider uppercase transition-colors ${isCustomizerActive ? 'bg-emerald-500 text-black border-transparent' : 'bg-white/70 dark:bg-zinc-900/70 backdrop-blur-3xl text-[var(--card-text-muted)] border-[var(--card-border)]'}`}
                        >
                            {isCustomizerActive ? 'تشخيص حي نشط' : 'قراءة ميسّرة'}
                        </button>
                        <span className="text-xs font-black text-amber-400">دعاء الاستخارة ومكث النية</span>
                    </div>

                    {isCustomizerActive && (
                        <div className="space-y-2">
                            <label className="text-[10px] text-[var(--card-text-muted)] font-bold block text-right">أدخل موضوع استخارتك لتجهيز الدعاء باسمك وحاجتك :</label>
                            <input 
                                type="text"
                                placeholder="مثلاً: (الالتحاق بكلية الاقتصاد) أو (السكن في بيت مكة)"
                                value={customIntention}
                                onChange={e => setCustomIntention(e.target.value)}
                                className="w-full h-11 bg-gray-50/70 dark:bg-zinc-800/70 backdrop-blur-3xl border border-[var(--card-border)] rounded-xl px-4 outline-none text-xs text-right focus:border-emerald-500/40 text-emerald-200"
                            />
                        </div>
                    )}

                    <div className="p-5 rounded-2xl bg-[#09090b]/40 border border-[var(--card-border)] space-y-4">
                        <blockquote className="font-amiri text-lg leading-relaxed text-[#c3ceca] text-justify">
                            «اللَّهُمَّ إنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ فَإِنَّكَ تَقْدِرُ وَلا أَقْدِرُ، وَتَعْلَمُ وَلا أَعْلَمُ، وَأَنْتَ عَلامُ الْغُيُوبِ، اللَّهُمَّ إنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الأَمْرَ {' '}
                            <span className="text-amber-400 font-bold bg-amber-400/10 px-2 rounded-md mx-1 border border-amber-400/20 shadow-sm inline-block">
                                {customIntention ? customIntention : '(تسمي حاجتك هنا)'}
                            </span> 
                            {' '} خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ، اللَّهُمَّ وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الأَمْرَ {' '}
                            <span className="text-amber-400 font-bold bg-amber-400/10 px-2 rounded-md mx-1 border border-amber-400/20 shadow-sm inline-block">
                                {customIntention ? customIntention : '(تسمي حاجتك هنا)'}
                            </span> 
                            {' '} شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ وَاقْدُرْ لِي الْخَيْرَ حَيْثُ كَانَ ثُمَّ ارْضِنِي بِهِ»
                        </blockquote>
                    </div>
                </div>

                {/* 3. Istikhara Logging Suite (سجل الاستخارة) */}
                <div className="space-y-4">
                    <div className="flex justify-between items-center text-right">
                        <button 
                            onClick={() => setIsFormOpen(!isFormOpen)}
                            className="px-4 py-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-300 text-[10px] font-black hover:bg-emerald-500/20 transition-all flex items-center gap-1.5 active:scale-95"
                        >
                            <Plus size={14} />
                            <span>تسجيل استخارة جديدة</span>
                        </button>
                        <div className="flex items-center gap-1.5">
                            <History size={15} className="text-[var(--card-text-muted)]" />
                            <span className="text-xs font-black text-[var(--card-text-muted)] font-amiri select-none">سجل استخاراتك ومتابعة النتائج</span>
                        </div>
                    </div>

                    {isFormOpen && (
                        <motion.form 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            onSubmit={handleAddLog} 
                            className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[32px] p-5 space-y-4 text-right shadow-sm"
                        >
                            <div className="space-y-2">
                                <label className="text-[11px] text-gray-600 dark:text-zinc-400 block font-bold px-1">موضوع أو نية الاستخارة بالكامل:</label>
                                <input 
                                    type="text" 
                                    placeholder="مثال: شراء سيارة من المعرض الفلاني..." 
                                    value={newTopic}
                                    onChange={e => setNewTopic(e.target.value)}
                                    className="w-full h-14 bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)]/50 border border-[var(--card-border)] rounded-2xl px-4 text-xs font-bold outline-none text-right focus:border-emerald-500/50 focus:bg-emerald-50/50 dark:focus:bg-emerald-500/5 transition-all text-[var(--card-text)]"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <label className="text-[11px] text-gray-600 dark:text-zinc-400 block font-bold px-1">التصنيف والباب:</label>
                                    <select 
                                        value={newCategory}
                                        onChange={e => setNewCategory(e.target.value as any)}
                                        className="w-full h-14 bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)]/50 border border-[var(--card-border)] rounded-2xl px-3 text-xs font-bold outline-none text-right text-[var(--card-text)] appearance-none"
                                        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\\\'http://www.w3.org/2000/svg\\\' width=\\\'16\\\' height=\\\'16\\\' viewBox=\\\'0 0 24 24\\\' fill=\\\'none\\\' stroke=\\\'%23a1a1aa\\\' stroke-width=\\\'2\\\' stroke-linecap=\\\'round\\\' stroke-linejoin=\\\'round\\\'%3E%3Cpath d=\\\'m6 9 6 6 6-6\\\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'left 12px center' }}
                                    >
                                        <option value="general">عام</option>
                                        <option value="work">وظيفة ومستقبل مال</option>
                                        <option value="marriage">شراكة زواج وأسرة</option>
                                        <option value="travel">سفر وهجرة وانتقال</option>
                                        <option value="study">دراسة وتخصص أكاديمي</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[11px] text-gray-600 dark:text-zinc-400 block font-bold px-1">الشعور الأولي بعد الصلاة:</label>
                                    <input 
                                        type="text" 
                                        placeholder="مثال: انشراح وطاقة تيسير" 
                                        value={newFeeling}
                                        onChange={e => setNewFeeling(e.target.value)}
                                        className="w-full h-14 bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)]/50 border border-[var(--card-border)] rounded-2xl px-4 text-xs font-bold outline-none text-right focus:border-emerald-500/50 focus:bg-emerald-50/50 dark:focus:bg-emerald-500/5 transition-all text-[var(--card-text)]"
                                    />
                                </div>
                            </div>

                            <button 
                                type="submit"
                                className="w-full h-14 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm rounded-2xl transition-colors shadow-[0_8px_20px_rgba(16,185,129,0.25)] flex items-center justify-center gap-2 mt-2 outline-none active:scale-[0.98]"
                            >
                                <ClipboardCheck size={18} />
                                <span>حفظ وتسجيل الاستخارة</span>
                            </button>
                        </motion.form>
                    )}

                    {logs.length > 0 ? (
                        <div className="space-y-3">
                            {logs.map((log) => (
                                <div 
                                    key={log.id}
                                    className="p-4 rounded-2xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-3xl border border-[var(--card-border)] flex flex-col gap-4 text-right"
                                >
                                    {/* Header list container */}
                                    <div className="flex justify-between items-start">
                                        <button 
                                            onClick={() => handleDeleteLog(log.id)}
                                            className="text-[var(--card-text-muted)] hover:text-rose-400 p-1 rounded-lg border border-[var(--card-border)] hover:bg-rose-500/10 transition-colors"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                        <div className="text-right flex items-center gap-2.5 flex-row-reverse">
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-white/70 dark:bg-zinc-900/70 backdrop-blur-3xl text-[var(--card-text-muted)] font-medium">
                                                {CATEGORY_NAMES[log.category] || log.category}
                                            </span>
                                            <h4 className="text-sm font-black font-amiri text-[var(--card-text)]">
                                                {log.topic}
                                            </h4>
                                        </div>
                                    </div>

                                    {/* Feelings and dates detail line */}
                                    <div className="grid grid-cols-2 gap-2 text-[10px] bg-gray-50/70 dark:bg-zinc-800/70 backdrop-blur-3xl p-2.5 rounded-xl text-[var(--card-text-muted)]">
                                        <div className="flex items-center gap-1 justify-end">
                                            <span>الراحة ماله: {log.feeling}</span>
                                            <Heart size={10} className="text-rose-400" />
                                        </div>
                                        <div className="flex items-center gap-1 justify-end">
                                            <span>أقيمت في {log.date}</span>
                                            <Calendar size={10} className="text-emerald-400" />
                                        </div>
                                    </div>

                                    {/* State toggler actions */}
                                    <div className="flex items-center justify-between border-t border-[var(--card-border)] pt-3">
                                        <div className="flex gap-1.5">
                                            <button 
                                                onClick={() => handleUpdateStatus(log.id, 'facilitated')}
                                                className={`px-2.5 py-1 rounded-md text-[9px] font-black transition-all ${log.status === 'facilitated' ? 'bg-emerald-500 text-black' : 'bg-white/70 dark:bg-zinc-900/70 backdrop-blur-3xl text-[var(--card-text-muted)]'}`}
                                            >
                                                تيسر وتوفيق 💚
                                            </button>
                                            <button 
                                                onClick={() => handleUpdateStatus(log.id, 'diverted')}
                                                className={`px-2.5 py-1 rounded-md text-[9px] font-black transition-all ${log.status === 'diverted' ? 'bg-amber-500 text-black' : 'bg-white/70 dark:bg-zinc-900/70 backdrop-blur-3xl text-[var(--card-text-muted)]'}`}
                                            >
                                                صُرف بالحمد 💛
                                            </button>
                                            <button 
                                                onClick={() => handleUpdateStatus(log.id, 'pending')}
                                                className={`px-2.5 py-1 rounded-md text-[9px] font-black transition-all ${log.status === 'pending' ? 'bg-sky-500 text-black' : 'bg-white/70 dark:bg-zinc-900/70 backdrop-blur-3xl text-[var(--card-text-muted)]'}`}
                                            >
                                                مستمر 💙
                                            </button>
                                        </div>

                                        <p className="text-[10px] text-[var(--card-text-muted)] font-bold">الحالة الإلهية:</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="py-12 border border-dashed border-[var(--card-border)] rounded-2xl flex flex-col items-center justify-center opacity-30 text-center">
                            <FileText size={28} className="text-[var(--card-text-muted)] mb-2" />
                            <p className="text-xs font-black font-amiri leading-normal">
                                لا توجد صلوات استخارة مسجلة بعد<br/>
                                استخدم خيار التسجيل لحفظ قراراتك ومتابعة تقديراتها.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default IstikharaTab;
