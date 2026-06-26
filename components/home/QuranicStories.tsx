import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, ChevronLeft } from 'lucide-react';

const STORIES = [
    {
        id: 1,
        prophet: 'يوسف عليه السلام',
        title: 'أحسن القصص',
        image: 'https://images.unsplash.com/photo-1542124287-115119d71fb4?auto=format&fit=crop&q=80&w=800',
        color: 'from-amber-500/80 to-orange-600/80',
        tags: ['الصبر', 'اليقين']
    },
    {
        id: 2,
        prophet: 'موسى عليه السلام',
        title: 'كليم الله',
        image: 'https://images.unsplash.com/photo-1682687982501-1e5898cb8f4b?auto=format&fit=crop&q=80&w=800',
        color: 'from-blue-500/80 to-cyan-600/80',
        tags: ['الشجاعة', 'التوكل']
    },
    {
        id: 3,
        prophet: 'إبراهيم عليه السلام',
        title: 'خليل الرحمن',
        image: 'https://images.unsplash.com/photo-1519817914152-2a641f5479dc?auto=format&fit=crop&q=80&w=800',
        color: 'from-emerald-500/80 to-teal-600/80',
        tags: ['التوحيد', 'التضحية']
    },
    {
        id: 4,
        prophet: 'نوح عليه السلام',
        title: 'أول رسل الله',
        image: 'https://images.unsplash.com/photo-1518182170546-076616fdca44?auto=format&fit=crop&q=80&w=800',
        color: 'from-indigo-500/80 to-purple-600/80',
        tags: ['الدعوة', 'الاستقامة']
    }
];

const QuranicStories: React.FC = () => {
    return (
        <div className="w-full py-8">
            <div className="flex items-center justify-between mb-12 px-8">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-3xl bg-[var(--card-bg)] border border-black/5 dark:border-[var(--card-border)] flex items-center justify-center text-[var(--theme-accent)] shadow-[0_20px_40px_rgba(255,255,255,0.03)]  group overflow-hidden relative">
                        <div className="absolute inset-0 bg-[var(--theme-accent)]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <BookOpen className="w-8 h-8 relative z-10 transition-transform group-hover:scale-110" />
                    </div>
                    <div>
                        <h2 className="text-4xl font-black text-white tracking-tighter leading-none drop-shadow-2xl">قصص الأنبياء</h2>
                        <p className="text-[11px] text-[var(--card-text-muted)] font-black uppercase tracking-[0.4em] mt-3">عبرة لأولي الألباب</p>
                    </div>
                </div>
                <button className="px-8 py-3.5 rounded-full bg-[var(--card-bg)] border border-black/5 dark:border-[var(--card-border)] text-[11px] font-black text-[var(--card-text-muted)] hover:text-white hover:bg-[var(--card-bg)] transition-all uppercase tracking-[0.3em] flex items-center gap-3  group shadow-2xl">
                    عرض الكل
                    <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1.5" />
                </button>
            </div>

            <div className="flex gap-10 overflow-x-auto pb-20 pt-4 px-8 no-scrollbar snap-x snap-mandatory -mx-8">
                {STORIES.map((story, idx) => (
                    <motion.div
                        key={story.id}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1, duration: 1, ease: [0.22, 1, 0.36, 1] }}
                        whileHover={{ y: -24, scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        className="flex-shrink-0 w-[400px] h-[600px] relative rounded-3xl overflow-hidden snap-center group cursor-pointer shadow-[0_80px_160px_-40px_rgba(0,0,0,0.8)] border border-black/5 dark:border-[var(--card-border)] transition-all duration-1000"
                    >
                        {/* Background Image */}
                        <div className="absolute inset-0">
                            <img 
                                src={story.image} 
                                alt={story.prophet}
                                className="w-full h-full object-cover transition-transform duration-[2500ms] ease-out group-hover:scale-110"
                                referrerPolicy="no-referrer"
                            />
                        </div>
                        
                        {/* Gradient Overlays */}
                        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/40 to-[#020202] opacity-90 group-hover:opacity-100 transition-opacity duration-1000" />
                        <div className={`absolute inset-0 bg-gradient-to-tr ${story.color} mix-blend-multiply opacity-60 group-hover:opacity-80 transition-opacity duration-1000`} />
                        
                        {/* Content */}
                        <div className="absolute inset-0 p-16 flex flex-col justify-between z-10">
                            <div className="flex justify-end gap-4">
                                {story.tags.map((tag, i) => (
                                    <span key={i} className="px-8 py-3 rounded-full bg-[var(--card-bg)]  border border-[var(--card-border)] text-[10px] font-black text-white uppercase tracking-[0.5em] shadow-2xl">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                            
                            <div className="relative transform transition-all duration-1000 group-hover:translate-y-[-20px]">
                                {/* Prestige Blurred Text Background */}
                                <div className="absolute -top-12 -left-8 text-[12rem] font-amiri text-white/[0.03] blur-2xl select-none pointer-events-none whitespace-nowrap leading-none">
                                    {story.prophet.split(' ')[0]}
                                </div>

                                <h3 className="text-8xl font-amiri text-white font-black mb-8 drop-shadow-[0_15px_40px_rgba(0,0,0,0.9)] leading-none relative z-10">{story.prophet}</h3>
                                <div className="flex items-center gap-6 relative z-10">
                                    <div className="w-14 h-px bg-[var(--theme-accent)] shadow-[0_0_20px_var(--theme-accent-glow)]" />
                                    <p className="text-2xl text-[var(--card-text-muted)] font-black drop-shadow-[0_6px_16px_rgba(0,0,0,0.6)] tracking-tight">
                                        {story.title}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Interactive Glow */}
                        <div className="absolute -inset-1 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 blur-3xl transition-opacity duration-1000 pointer-events-none" />
                        
                        {/* Bottom Accent */}
                        <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default QuranicStories;
