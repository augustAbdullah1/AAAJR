import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, PenTool, CheckCircle, X } from 'lucide-react';
import TiltCard from './TiltCard';

const DailyReflection: React.FC = () => {
    const [isWriting, setIsWriting] = useState(false);
    const [reflection, setReflection] = useState('');
    const [savedReflection, setSavedReflection] = useState<string | null>(null);

    const handleSave = () => {
        if (reflection.trim()) {
            setSavedReflection(reflection);
            setIsWriting(false);
        }
    };

    return (
        <TiltCard>
            <div className="relative overflow-hidden rounded-3xl p-10 bg-[var(--card-bg)] border border-black/5 dark:border-[var(--card-border)]  shadow-[0_40px_80px_-20px_rgba(0,0,0,0.4)] group">
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 group-hover:opacity-100 opacity-50 transition-opacity duration-1000"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-emerald-500/10 to-teal-500/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2 group-hover:opacity-100 opacity-50 transition-opacity duration-1000"></div>

                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-10">
                        <div className="flex items-center gap-5">
                            <div className="w-14 h-14 rounded-3xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-[0_10px_30px_rgba(99,102,241,0.15)]">
                                <Sparkles className="w-7 h-7" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-white tracking-tight">تأملات اليوم</h3>
                                <p className="text-[10px] text-[var(--card-text-muted)] uppercase tracking-[0.3em] font-black mt-1">JOURNAL YOUR SPIRITUAL JOURNEY</p>
                            </div>
                        </div>
                        {!isWriting && !savedReflection && (
                            <motion.button 
                                whileHover={{ scale: 1.1, rotate: 5, backgroundColor: 'rgba(255,255,255,0.1)' }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => setIsWriting(true)}
                                className="w-12 h-12 rounded-3xl bg-[var(--card-bg)] text-white flex items-center justify-center transition-all border border-[var(--card-border)] shadow-xl"
                            >
                                <PenTool className="w-6 h-6" />
                            </motion.button>
                        )}
                    </div>

                    <AnimatePresence mode="wait">
                        {isWriting ? (
                            <motion.div
                                key="writing"
                                initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
                                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                                exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
                                className="space-y-8"
                            >
                                <div className="relative">
                                    <textarea
                                        value={reflection}
                                        onChange={(e) => setReflection(e.target.value)}
                                        placeholder="بماذا تشعر اليوم؟ ما هي النعمة التي تشكر الله عليها؟..."
                                        className="w-full h-56 bg-gray-50 dark:bg-zinc-900 border border-[var(--card-border)] rounded-3xl p-8 text-white placeholder:text-[var(--card-text-muted)] resize-none focus:outline-none focus:bg-gray-50 dark:bg-zinc-900 focus:border-indigo-500/30 transition-all duration-700 font-amiri text-2xl leading-relaxed shadow-inner"
                                        autoFocus
                                    />
                                    <div className="absolute bottom-4 right-6 text-[10px] font-black text-[var(--card-text-muted)] uppercase tracking-widest">
                                        {reflection.length} CHARACTERS
                                    </div>
                                </div>
                                <div className="flex items-center justify-end gap-6">
                                    <button 
                                        onClick={() => setIsWriting(false)}
                                        className="px-8 py-4 rounded-3xl bg-[var(--card-bg)] hover:bg-[var(--card-bg)] text-[var(--card-text-muted)] transition-all text-[10px] font-black uppercase tracking-[0.2em] border border-[var(--card-border)]"
                                    >
                                        إلغاء
                                    </button>
                                    <button 
                                        onClick={handleSave}
                                        disabled={!reflection.trim()}
                                        className="px-10 py-4 rounded-3xl bg-indigo-500 hover:bg-indigo-600 disabled:opacity-20 disabled:cursor-not-allowed text-white transition-all text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-4 shadow-[0_20px_40px_rgba(99,102,241,0.3)]"
                                    >
                                        <CheckCircle className="w-5 h-5" />
                                        حفظ التأمل
                                    </button>
                                </div>
                            </motion.div>
                        ) : savedReflection ? (
                            <motion.div
                                key="saved"
                                initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
                                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                                exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
                                className="relative group/saved"
                            >
                                <div className="relative p-10 rounded-3xl bg-[var(--card-bg)] border border-black/5 dark:border-[var(--card-border)] text-[var(--card-text-muted)] leading-[1.8] font-amiri text-3xl text-center italic shadow-inner">
                                    <span className="absolute -top-4 -right-2 text-8xl text-indigo-500/10 font-serif select-none">"</span>
                                    <div className="relative z-10 font-black drop-shadow-lg">
                                        {savedReflection}
                                    </div>
                                    <span className="absolute -bottom-10 -left-2 text-8xl text-indigo-500/10 font-serif select-none">"</span>
                                </div>
                                <button 
                                    onClick={() => {
                                        setSavedReflection(null);
                                        setReflection('');
                                    }}
                                    className="absolute -top-4 -left-4 w-10 h-10 rounded-full bg-gray-50 dark:bg-zinc-900 text-[var(--card-text-muted)] hover:text-white flex items-center justify-center opacity-0 group-hover/saved:opacity-100 transition-all duration-500 shadow-2xl border border-[var(--card-border)]"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="empty"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="py-16 text-center"
                            >
                                <div className="w-20 h-20 rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-center mx-auto mb-6 text-[var(--card-text-muted)]">
                                    <PenTool className="w-8 h-8" />
                                </div>
                                <p className="text-[var(--card-text-muted)] text-sm font-black uppercase tracking-[0.2em]">لم تقم بتدوين أي تأملات اليوم</p>
                                <button 
                                    onClick={() => setIsWriting(true)}
                                    className="mt-6 text-indigo-400 hover:text-indigo-300 text-[10px] font-black uppercase tracking-[0.4em] transition-all border-b border-indigo-400/20 pb-1"
                                >
                                    ابدأ التدوين الآن
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </TiltCard>
    );
};

export default DailyReflection;
