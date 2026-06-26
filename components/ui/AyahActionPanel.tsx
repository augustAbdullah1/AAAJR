import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Pause, BookOpen, Languages, Type, Speaker, Volume2, Info, ChevronLeft, AlertCircle } from 'lucide-react';
import { getAyahTafseer, getAyahTranslation, getAyahTransliteration } from '../../services/quranService';
import type { Ayah, Profile } from '../../types';
import { toArabicNumerals } from '../../translations';
import { logActivity } from '../../services/activityService';

interface AyahActionPanelProps {
    ayah: Ayah;
    onClose: () => void;
    onPlay: (ayah: Ayah) => void;
    isPlaying: boolean;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
}

const AyahActionPanel: React.FC<AyahActionPanelProps> = ({ ayah, onClose, onPlay, isPlaying, profile, setProfile }) => {
    const [activeTab, setActiveTab] = useState<'tafsir' | 'translation' | 'spelling'>('tafsir');
    const [content, setContent] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchContent = async () => {
            setLoading(true);
            setError(false);
            try {
                let result: string | null = null;
                if (activeTab === 'tafsir') {
                    const data = await getAyahTafseer(ayah.surah?.number || 1, ayah.numberInSurah, 'ar.jalalayn');
                    result = data?.text || 'تعذر تحميل التفسير';
                } else if (activeTab === 'translation') {
                    result = await getAyahTranslation(ayah.surah?.number || 1, ayah.numberInSurah, 'en');
                } else if (activeTab === 'spelling') {
                    result = await getAyahTransliteration(ayah.surah?.number || 1, ayah.numberInSurah);
                }
                setContent(result || 'لا يوجد محتوى متوفر');
            } catch (e) {
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchContent();
    }, [activeTab, ayah]);

    return (
        <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            className="fixed inset-x-0 bottom-0 z-[300] bg-neutral-900 border-t border-[var(--card-border)] rounded-t-[2.5rem] shadow-[0_-20px_60px_rgba(0,0,0,0.5)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-12 h-1 bg-[var(--card-bg)] rounded-full" />
            
            <div className="p-6 pt-8 max-h-[85vh] overflow-y-auto no-scrollbar">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex flex-col">
                        <h3 className="text-xl font-black text-white font-amiri">الآية {toArabicNumerals(ayah.numberInSurah)}</h3>
                        <p className="text-[10px] text-[var(--card-text-muted)] font-black uppercase tracking-widest">{ayah.surah?.name}</p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="w-10 h-10 rounded-full bg-[var(--card-bg)] flex items-center justify-center text-[var(--card-text-muted)]"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-2 gap-3 mb-8">
                    <button 
                        onClick={() => {
                            onPlay(ayah);
                            logActivity(profile, setProfile, {
                                type: 'audio',
                                target: `الآية ${ayah.numberInSurah}`,
                                detail: `استمع إلى صوت الآية من سورة ${ayah.surah?.name}`
                            });
                        }}
                        className={`flex items-center justify-center gap-3 py-4 rounded-3xl transition-all relative overflow-hidden ${
                            isPlaying ? 'bg-amber-500 text-black' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] border border-[var(--card-border)]'
                        }`}
                    >
                        {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
                        <span className="font-black text-xs">استماع</span>
                    </button>
                    <button 
                        className="flex items-center justify-center gap-3 py-4 rounded-3xl bg-[var(--card-bg)] text-[var(--card-text-muted)] border border-[var(--card-border)] transition-all"
                    >
                        <Volume2 className="w-5 h-5" />
                        <span className="font-black text-xs">تكرار الآية</span>
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex bg-[var(--card-bg)] p-1.5 rounded-2xl border border-[var(--card-border)] mb-6">
                    <button 
                        onClick={() => {
                            setActiveTab('tafsir');
                            logActivity(profile, setProfile, {
                                type: 'read',
                                target: `الآية ${ayah.numberInSurah}`,
                                detail: `اطلع على تفسير الآية من سورة ${ayah.surah?.name}`
                            });
                        }}
                        className={`flex-1 py-3 px-4 rounded-xl text-[11px] font-black transition-all flex items-center justify-center gap-2 ${
                            activeTab === 'tafsir' ? 'bg-white text-black' : 'text-[var(--card-text-muted)] hover:text-white'
                        }`}
                    >
                        <BookOpen className="w-3.5 h-3.5" />
                        تفسير
                    </button>
                    <button 
                        onClick={() => setActiveTab('translation')}
                        className={`flex-1 py-3 px-4 rounded-xl text-[11px] font-black transition-all flex items-center justify-center gap-2 ${
                            activeTab === 'translation' ? 'bg-white text-black' : 'text-[var(--card-text-muted)] hover:text-white'
                        }`}
                    >
                        <Languages className="w-3.5 h-3.5" />
                        ترجمة
                    </button>
                    <button 
                        onClick={() => setActiveTab('spelling')}
                        className={`flex-1 py-3 px-4 rounded-xl text-[11px] font-black transition-all flex items-center justify-center gap-2 ${
                            activeTab === 'spelling' ? 'bg-white text-black' : 'text-[var(--card-text-muted)] hover:text-white'
                        }`}
                    >
                        <Type className="w-3.5 h-3.5" />
                        تهجئة
                    </button>
                </div>

                {/* Content Area */}
                <div className="relative min-h-[200px] bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 mb-12">
                    <AnimatePresence mode="wait">
                        {loading ? (
                            <motion.div 
                                key="loader"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 flex flex-col items-center justify-center gap-4"
                            >
                                <div className="w-8 h-8 border-2 border-[var(--card-border)] border-t-amber-500 rounded-full animate-spin" />
                                <span className="text-[9px] font-black text-[var(--card-text-muted)] uppercase tracking-[0.3em]">تحميل...</span>
                            </motion.div>
                        ) : error ? (
                            <motion.div 
                                key="error"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex flex-col items-center justify-center h-full gap-4 text-rose-500/60"
                            >
                                <AlertCircle className="w-8 h-8" />
                                <span className="text-xs font-bold">حدث خطأ أثناء جلب البيانات</span>
                            </motion.div>
                        ) : (
                            <motion.div 
                                key={activeTab}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`text-right leading-relaxed ${
                                    activeTab === 'tafsir' ? 'text-lg font-amiri text-[var(--card-text-muted)]' : 'text-sm font-sans text-[var(--card-text-muted)]'
                                }`}
                                dir={activeTab === 'tafsir' ? 'rtl' : 'ltr'}
                            >
                                {content}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    );
};

export default AyahActionPanel;
