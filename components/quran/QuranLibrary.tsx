import React from 'react';
import { motion } from 'framer-motion';
import { Book, Download, Headphones, FileText, ChevronLeft, Sparkles } from 'lucide-react';
import { useNumberFormatter } from '../../translations';
import type { Settings } from '../../types';

const LIBRARY_ITEMS = [
    {
        id: 1,
        title: "تفسير ابن كثير",
        type: "كتاب",
        icon: Book,
        color: "from-blue-500/20 to-indigo-900/40",
        textColor: "text-blue-400",
        size: "15 MB",
        downloads: "12K"
    },
    {
        id: 2,
        title: "المصحف المعلم",
        type: "صوتيات",
        icon: Headphones,
        color: "from-emerald-500/20 to-teal-900/40",
        textColor: "text-emerald-400",
        size: "1.2 GB",
        downloads: "8.5K"
    },
    {
        id: 3,
        title: "أسباب النزول",
        type: "مقال",
        icon: FileText,
        color: "from-rose-500/20 to-pink-900/40",
        textColor: "text-rose-400",
        size: "2 MB",
        downloads: "5K"
    },
    {
        id: 4,
        title: "تجويد القرآن",
        type: "دورة",
        icon: Sparkles,
        color: "from-amber-500/20 to-orange-900/40",
        textColor: "text-amber-400",
        size: "500 MB",
        downloads: "20K"
    }
];

const QuranLibrary: React.FC<{ settings: Settings }> = ({ settings }) => {
    const formatNumber = useNumberFormatter(settings);
    return (
        <div className="w-full my-8">
            <div className="flex items-center justify-between mb-8 px-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-3xl bg-[var(--theme-accent)]/10 border-none flex items-center justify-center text-[var(--theme-accent)] shadow-[0_10px_20px_var(--theme-accent-glow)]">
                        <Book className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-white tracking-tight">المكتبة القرآنية</h2>
                        <p className="text-[10px] text-[var(--card-text-muted)] font-black uppercase tracking-[0.3em] mt-1.5">Quranic Library</p>
                    </div>
                </div>
                <button className="text-xs font-black text-[var(--theme-accent)] hover:text-white transition-all duration-500 flex items-center gap-2 bg-[var(--card-bg)] px-5 py-2.5 rounded-full  group">
                    عرض الكل <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {LIBRARY_ITEMS.map((item, index) => (
                    <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1, duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
                        whileHover={{ y: -12, scale: 1.03 }}
                        className="relative overflow-hidden rounded-3xl bg-[var(--card-bg)]  border-none p-10 group cursor-pointer shadow-[0_40px_80px_-20px_rgba(0,0,0,0.4)]"
                    >
                        <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-100 transition-opacity duration-1000`} />
                        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                        
                        <div className="relative z-10 flex flex-col h-full justify-between">
                            <div className="flex justify-between items-start mb-10">
                                <div className={`w-16 h-16 rounded-3xl bg-gray-50 dark:bg-zinc-900 border-none flex items-center justify-center ${item.textColor} shadow-2xl group-hover:scale-110 group-hover:-rotate-12 transition-all duration-700 `}>
                                    <item.icon className="w-8 h-8" />
                                </div>
                                <span className="text-[10px] font-black text-[var(--card-text-muted)] uppercase tracking-[0.3em] bg-[var(--card-bg)] px-5 py-2 rounded-full border-none  shadow-inner">
                                    {item.type}
                                </span>
                            </div>

                            <div>
                                <h3 className="text-2xl font-amiri font-black text-white mb-4 group-hover:text-[var(--theme-accent)] transition-colors duration-700 drop-shadow-2xl">
                                    {item.title}
                                </h3>
                                <div className="flex items-center justify-between text-[11px] font-black font-mono text-[var(--card-text-muted)] uppercase tracking-[0.2em]">
                                    <span className="bg-gray-50 dark:bg-zinc-900 px-4 py-1.5 rounded-3xl ">{formatNumber(item.size)}</span>
                                    <span className="flex items-center gap-2 bg-gray-50 dark:bg-zinc-900 px-4 py-1.5 rounded-3xl ">
                                        <Download className="w-4 h-4" /> {formatNumber(item.downloads)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default QuranLibrary;
