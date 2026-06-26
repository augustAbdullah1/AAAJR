import { UnifiedHeader } from '../ui/UnifiedHeader';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    X, 
    Sparkles, 
    Heart, 
    BookOpen, 
    Sun, 
    Moon, 
    Zap, 
    Quote, 
    ArrowRight,
    Star,
    Umbrella,
    Globe
} from 'lucide-react';

interface ArafahSectionProps {
    isOpen: boolean;
    onClose: () => void;
}

const ARAFAH_BENEFITS = [
    {
        title: "إكمال الدين وإتمام النعمة",
        desc: "في هذا اليوم نزل قوله تعالى: {اليوم أكملت لكم دينكم وأتممت عليكم نعمتي ورضيت لكم الإسلام دينا}",
        icon: <Sparkles className="w-5 h-5 text-amber-400" />
    },
    {
        title: "تكفير سنتين من الذنوب",
        desc: "صيام يوم عرفة يكفر السنة الماضية والسنة الباقية لغير الحاج.",
        icon: <Zap className="w-5 h-5 text-emerald-400" />
    },
    {
        title: "يوم العتق من النار",
        desc: "ما من يوم أكثر من أن يعتق الله فيه عبداً من النار من يوم عرفة.",
        icon: <Heart className="w-5 h-5 text-rose-400" />
    },
    {
        title: "دنو الرب ومباهاة الملائكة",
        desc: "يدنو الله عز وجل من عباده عشية عرفة ويباهي بهم الملائكة.",
        icon: <Star className="w-5 h-5 text-sky-400" />
    }
];

const ARAFAH_DUAS = [
    {
        text: "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير",
        source: "خير الدعاء دعاء يوم عرفة"
    },
    {
        text: "ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار",
        source: "من جوامع دعاء النبي ﷺ"
    },
    {
        text: "اللهم إني أسألك الهدى والتقى والعفاف والغنى",
        source: "دعاء مستحب"
    },
    {
        text: "اللهم اغفر لي ذنبي كله، دقه وجله، وأوله وآخره، وعلانيته وسره",
        source: "دعاء طلب المغفرة"
    },
    {
        text: "اللهم إنك عفو كريم تحب العفو فاعفُ عني",
        source: "دعاء العتق"
    },
    {
        text: "يا حي يا قيوم برحمتك أستغيث أصلح لي شأني كله ولا تكلني إلى نفسي طرفة عين",
        source: "دعاء الكرب والطلب"
    },
    {
        text: "اللهم إني أسألك من الخير كله عاجله وآجله ما علمت منه وما لم أعلم، وأعوذ بك من الشر كله عاجله وآجله ما علمت منه وما لم أعلم",
        source: "جوامع الكلم"
    }
];

const ArafahSection: React.FC<ArafahSectionProps> = ({ isOpen, onClose }) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[500] bg-[#020604] flex flex-col text-[var(--card-text)] font-sans overflow-hidden"
                >
                    {/* Background Aesthetics */}
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05] pointer-events-none" />
                    <div className="absolute -top-32 -left-32 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px]" />
                    <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px]" />

                    {/* Header */}
                    

                    {/* Content Scrollable */}
                    <div className="p-6 space-y-12 pb-32">
                        {/* Hero Intro */}
                        <div className="text-center space-y-4 py-8">
                            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-500/20 to-orange-600/20 border border-amber-500/30 flex items-center justify-center mx-auto mb-6 shadow-[0_0_50px_rgba(245,158,11,0.1)]">
                                <Sun className="w-10 h-10 text-amber-500" />
                            </div>
                            <h3 className="text-4xl font-black font-amiri leading-tight">يوم يباهي الله به ملائكته</h3>
                            <p className="text-sm text-[var(--card-text-muted)] leading-relaxed max-w-sm mx-auto font-medium">
                                هو اليوم التاسع من شهر ذي الحجة، وهو ركن الحج الأعظم، واليوم الذي استجاب الله فيه دعاء الرسل وأتباعهم.
                            </p>
                        </div>

                        {/* Benefits Sections */}
                        <section className="space-y-6">
                            <div className="flex flex-col items-center gap-2 mb-8 text-center">
                                <h4 className="text-2xl font-black font-amiri text-emerald-400">فضائل يوم عرفة</h4>
                                <div className="w-12 h-0.5 bg-emerald-500/20 rounded-full" />
                            </div>
                            
                            <div className="grid grid-cols-1 gap-4">
                                {ARAFAH_BENEFITS.map((benefit, idx) => (
                                    <motion.div 
                                        key={idx}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.1 }}
                                        className="p-6 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] flex gap-5 items-start text-right"
                                    >
                                        <div className="flex-1 space-y-1">
                                            <h5 className="font-black text-lg font-amiri text-[var(--card-text)]">{benefit.title}</h5>
                                            <p className="text-xs text-[var(--card-text-muted)] leading-relaxed">{benefit.desc}</p>
                                        </div>
                                        <div className="w-12 h-12 rounded-2xl bg-[var(--card-bg)] flex items-center justify-center border border-[var(--card-border)]">
                                            {benefit.icon}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </section>

                        {/* Duas Section */}
                        <section className="space-y-6">
                            <div className="flex flex-col items-center gap-2 mb-8 text-center">
                                <h4 className="text-2xl font-black font-amiri text-amber-500">أدعية يوم عرفة</h4>
                                <p className="text-[9px] font-black text-[var(--card-text-muted)] uppercase tracking-widest leading-none">Best Supplications</p>
                                <div className="w-12 h-0.5 bg-amber-500/20 rounded-full mt-2" />
                            </div>

                            <div className="space-y-4">
                                {ARAFAH_DUAS.map((dua, idx) => (
                                    <motion.div 
                                        key={idx}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.4 + (idx * 0.05) }}
                                        className="group relative p-8 rounded-3xl bg-gradient-to-br from-neutral-900/60 to-transparent border border-[var(--card-border)] hover:border-gray-200 dark:hover:border-zinc-700 transition-all text-center space-y-6"
                                    >
                                        <div className="absolute top-4 right-6 opacity-10 group-hover:opacity-20 transition-opacity">
                                            <Quote className="w-8 h-8 text-[var(--card-text)] rotate-180" />
                                        </div>
                                        
                                        <p className="text-2xl font-amiri leading-relaxed font-black text-[var(--card-text)] px-4">
                                            {dua.text}
                                        </p>
                                        
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="h-px w-12 bg-[var(--card-bg)]" />
                                            <span className="text-[8px] font-black text-amber-500/40 uppercase tracking-widest">{dua.source}</span>
                                        </div>

                                        <div className="absolute bottom-4 left-6 flex gap-2">
                                            <button className="p-2 rounded-lg bg-[var(--card-bg)] text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white transition-colors">
                                                <Star className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </section>

                        {/* Practical Tips */}
                        <section className="p-10 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-6 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
                                <Umbrella className="w-32 h-32 text-emerald-400" />
                            </div>
                            <div className="relative z-10 space-y-4">
                                <h4 className="text-2xl font-black font-amiri text-emerald-400">كيف تستغل هذا اليوم؟</h4>
                                <ul className="text-sm text-[var(--card-text-muted)] space-y-3 leading-relaxed">
                                    <li>• احرص على الصيام بنيّة احتساب الأجر</li>
                                    <li>• أكثر من التهليل والتحميد والتكبير</li>
                                    <li>• ركز على الدعاء في وقت العصر حتى المغرب</li>
                                    <li>• سامح الجميع ونقِ قلبك لتستقبل النفحات</li>
                                </ul>
                            </div>
                        </section>

                        {/* Closing Branding */}
                        <div className="pt-20 text-center space-y-4">
                            <div className="w-1 h-8 bg-[var(--card-bg)] rounded-full mx-auto" />
                            <p className="text-[10px] font-black text-[var(--card-text-muted)] uppercase tracking-[0.4em]">اللهم تقبل منا ومنكم</p>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default ArafahSection;
