import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Radio, Play, Square, Volume2, Activity } from 'lucide-react';


interface Stream {
    id: string;
    name: string;
    url: string;
    color: string;
    image: string;
}

const STREAMS: Stream[] = [
    {
        id: 'makkah',
        name: 'إذاعة القرآن الكريم',
        url: 'https://qurango.net/radio/tarteel',
        color: 'from-emerald-500 to-teal-700',
        image: 'https://images.unsplash.com/photo-1565552643983-c44b8efabc34?auto=format&fit=crop&q=80&w=400&h=400'
    },
    {
        id: 'madinah',
        name: 'إذاعة السنة النبوية',
        url: 'https://qurango.net/radio/sunna',
        color: 'from-amber-500 to-orange-700',
        image: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&q=80&w=400&h=400'
    },
    {
        id: 'abdulbasit',
        name: 'عبدالباسط عبدالصمد',
        url: 'https://qurango.net/radio/abdulbasit_abdulsamad',
        color: 'from-indigo-500 to-purple-700',
        image: 'https://images.unsplash.com/photo-1609599006353-e629aaab315d?auto=format&fit=crop&q=80&w=400&h=400'
    },
    {
        id: 'maher',
        name: 'ماهر المعيقلي',
        url: 'https://qurango.net/radio/maher',
        color: 'from-sky-500 to-blue-700',
        image: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&q=80&w=400&h=400'
    },
    {
        id: 'alafasi',
        name: 'مشاري العفاسي',
        url: 'https://qurango.net/radio/alafasi',
        color: 'from-rose-500 to-pink-700',
        image: 'https://images.unsplash.com/photo-1577985051167-0d49eec21977?auto=format&fit=crop&q=80&w=400&h=400'
    },
    {
        id: 'sudais',
        name: 'عبدالرحمن السديس',
        url: 'https://qurango.net/radio/sudaes',
        color: 'from-emerald-600 to-teal-800',
        image: 'https://images.unsplash.com/photo-1585036156171-384164a8c675?auto=format&fit=crop&q=80&w=400&h=400'
    },
    {
        id: 'shuraim',
        name: 'سعود الشريم',
        url: 'https://qurango.net/radio/shuraym',
        color: 'from-blue-600 to-indigo-800',
        image: 'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&q=80&w=400&h=400'
    },
    {
        id: 'yasser',
        name: 'ياسر الدوسري',
        url: 'https://qurango.net/radio/yasser_aldosari',
        color: 'from-purple-600 to-fuchsia-800',
        image: 'https://images.unsplash.com/photo-1519817914152-2a640f09a1a0?auto=format&fit=crop&q=80&w=400&h=400'
    },
    {
        id: 'ajmi',
        name: 'أحمد بن علي العجمي',
        url: 'https://qurango.net/radio/ahmad_alajmy',
        color: 'from-orange-600 to-red-800',
        image: 'https://images.unsplash.com/photo-1580418827493-f2b22c0a76cb?auto=format&fit=crop&q=80&w=400&h=400'
    },
    {
        id: 'minshawi',
        name: 'محمد صديق المنشاوي',
        url: 'https://qurango.net/radio/minshawi',
        color: 'from-teal-600 to-cyan-800',
        image: 'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&q=80&w=400&h=400'
    }
];

export const LiveStreamsSection: React.FC = () => {
    const [activeStream, setActiveStream] = useState<Stream | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        if (!audioRef.current) {
            audioRef.current = new Audio();
            audioRef.current.addEventListener('playing', () => {
                setIsLoading(false);
                setIsPlaying(true);
            });
            audioRef.current.addEventListener('pause', () => setIsPlaying(false));
            audioRef.current.addEventListener('waiting', () => setIsLoading(true));
            audioRef.current.addEventListener('error', () => {
                setIsLoading(false);
                setIsPlaying(false);
            });
        }

        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.removeAttribute('src');
                audioRef.current.load();
            }
        };
    }, []);

    const togglePlay = (stream: Stream) => {
        if (!audioRef.current) return;

        if (activeStream?.id === stream.id) {
            if (isPlaying) {
                audioRef.current.pause();
            } else {
                setIsLoading(true);
                audioRef.current.play();
            }
        } else {
            setActiveStream(stream);
            setIsLoading(true);
            audioRef.current.src = stream.url;
            audioRef.current.play();
        }
    };

    return (
        <div className="w-full mt-8 relative">
            <div className="flex items-center justify-between mb-12 px-8">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-red-500/20 to-rose-600/20 flex items-center justify-center text-red-500 border border-red-500/10 shadow-[0_20px_40px_rgba(239,68,68,0.15)] relative overflow-hidden group">
                        <div className="absolute inset-0 bg-red-500/10 animate-pulse" />
                        <Radio className="w-8 h-8 relative z-10 transition-transform group-hover:scale-110" />
                    </div>
                    <div>
                        <h3 className="text-4xl font-black text-white tracking-tighter leading-none drop-shadow-2xl">بثوث موثوقة</h3>
                        <p className="text-[11px] text-[var(--card-text-muted)] font-black uppercase tracking-[0.4em] mt-3">استمع للقرآن الكريم على مدار الساعة</p>
                    </div>
                </div>
                <div className="flex items-center gap-3 bg-red-500/10 px-6 py-3 rounded-full border border-red-500/10 shadow-[0_0_30px_rgba(239,68,68,0.1)] ">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_15px_rgba(239,68,68,1)]"></span>
                    <span className="text-[11px] font-black text-red-400 uppercase tracking-[0.2em]">مباشر الآن</span>
                </div>
            </div>

            <div className="flex overflow-x-auto custom-scroll gap-8 pb-16 px-8 -mx-8 snap-x snap-mandatory hide-scrollbar">
                {STREAMS.map((stream) => {
                    const isActive = activeStream?.id === stream.id;
                    
                    return (
                        <motion.div
                            key={stream.id}
                            whileHover={{ y: -20, scale: 1.02 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => togglePlay(stream)}
                            className={`relative flex-shrink-0 w-72 h-96 rounded-3xl overflow-hidden cursor-pointer snap-center group border border-black/5 dark:border-[var(--card-border)] transition-all duration-1000 ${isActive ? 'shadow-[0_80px_160px_-40px_rgba(0,0,0,0.9)] ring-2 ring-white/20' : 'shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)] hover:shadow-[0_60px_120px_-30px_rgba(0,0,0,0.8)]'}`}
                        >
                            {stream.image && stream.image !== "" && (
                                <img 
                                    src={stream.image} 
                                    alt={stream.name} 
                                    className={`absolute inset-0 w-full h-full object-cover transition-transform duration-[2500ms] ease-out ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}
                                    referrerPolicy="no-referrer"
                                />
                            )}
                            <div className={`absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent transition-opacity duration-1000 ${isActive ? 'opacity-95' : 'opacity-85 group-hover:opacity-95'}`} />
                            <div className={`absolute inset-0 bg-gradient-to-br ${stream.color} mix-blend-overlay transition-opacity duration-1000 ${isActive ? 'opacity-80' : 'opacity-50 group-hover:opacity-70'}`} />
                            
                            <div className="absolute inset-0 p-12 flex flex-col justify-between z-10">
                                <div className="flex justify-between items-start">
                                    {isActive && isPlaying ? (
                                        <div className="flex gap-2 items-end h-8 bg-[var(--card-bg)] px-4 py-2.5 rounded-3xl  border border-[var(--card-border)] shadow-2xl">
                                            <motion.div animate={{ height: [6, 18, 6] }} transition={{ repeat: Infinity, duration: 0.8, ease: "easeInOut" }} className="w-1.5 bg-white rounded-full shadow-[0_0_10px_white]" />
                                            <motion.div animate={{ height: [6, 24, 6] }} transition={{ repeat: Infinity, duration: 0.8, delay: 0.2, ease: "easeInOut" }} className="w-1.5 bg-white rounded-full shadow-[0_0_10px_white]" />
                                            <motion.div animate={{ height: [6, 14, 6] }} transition={{ repeat: Infinity, duration: 0.8, delay: 0.4, ease: "easeInOut" }} className="w-1.5 bg-white rounded-full shadow-[0_0_10px_white]" />
                                        </div>
                                    ) : (
                                        <div className="w-12 h-12 rounded-3xl bg-[var(--card-bg)]  border border-[var(--card-border)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                                            <Radio className="w-5 h-5 text-[var(--card-text-muted)]" />
                                        </div>
                                    )}
                                    
                                    <div className={`w-16 h-16 rounded-full flex items-center justify-center  transition-all duration-700 shadow-2xl ${isActive ? 'bg-white text-black scale-110 shadow-[0_0_50px_rgba(255,255,255,0.4)]' : 'bg-gray-50 dark:bg-zinc-900 text-white border border-[var(--card-border)] group-hover:bg-[var(--card-bg)]'}`}>
                                        {isActive && isLoading ? (
                                            <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin" />
                                        ) : isActive && isPlaying ? (
                                            <Square className="w-6 h-6 fill-current" />
                                        ) : (
                                            <Play className="w-7 h-7 ml-1.5 fill-current transition-transform group-hover:scale-110" />
                                        )}
                                    </div>
                                </div>
                                
                                <div className="transform transition-all duration-1000 group-hover:translate-y-[-12px]">
                                    <h4 className="text-white font-black text-3xl leading-tight mb-6 drop-shadow-[0_8px_24px_rgba(0,0,0,0.8)] font-amiri tracking-tight">{stream.name}</h4>
                                    <div className="flex items-center gap-4">
                                        <div className={`h-px flex-grow transition-all duration-1000 ${isActive ? 'bg-[var(--theme-accent)] w-12' : 'bg-[var(--card-bg)] w-6 group-hover:w-10'}`} />
                                        <p className={`text-[11px] uppercase tracking-[0.5em] font-black transition-colors duration-1000 whitespace-nowrap ${isActive ? 'text-[var(--theme-accent)]' : 'text-[var(--card-text-muted)] group-hover:text-[var(--card-text-muted)]'}`}>
                                            {isActive && isPlaying ? 'مباشر الآن' : isActive && isLoading ? 'جاري التحميل...' : 'اضغط للاستماع'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            
                            {isActive && isPlaying && (
                                <motion.div 
                                    layoutId="active-stream-indicator"
                                    className="absolute bottom-0 left-0 right-0 h-3 bg-gradient-to-r from-transparent via-[var(--theme-accent)] to-transparent opacity-90 shadow-[0_0_40px_var(--theme-accent-glow)]"
                                />
                            )}
                        </motion.div>
                    );
                })}
            </div>
            
            {/* Custom Scrollbar Styles for this section */}
            <style dangerouslySetInnerHTML={{__html: `
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}} />
        </div>
    );
};
