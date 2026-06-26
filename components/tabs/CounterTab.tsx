
import React, { useState, useEffect, useRef } from 'react';
import useLocalStorage from '../../hooks/useLocalStorage';
import type { Dhikr, Profile, Settings } from '../../types';
import { INITIAL_DHIKR_LIST } from '../../constants';
import Modal from '../ui/Modal';
import { useNumberFormatter } from '../../translations';

interface CounterTabProps {
    settings: Settings;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
}

const CounterTab: React.FC<CounterTabProps> = ({ settings, profile, setProfile }) => {
    const formatNumber = useNumberFormatter(settings);
    const [count, setCount] = useLocalStorage('counter', 0);
    const [dhikrList] = useLocalStorage<Dhikr[]>('dhikrList', INITIAL_DHIKR_LIST);
    const [currentDhikr, setCurrentDhikr] = useLocalStorage<Dhikr>(
        'currentDhikr', 
        dhikrList[0]
    );
    const [isDhikrModalOpen, setIsDhikrModalOpen] = useState(false);
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    
    // Visual feedback state
    const [isPressed, setIsPressed] = useState(false);
    const [ripples, setRipples] = useState<{id: number, x: number, y: number}[]>([]);

    // Audio Refs
    const clickSoundRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        // Simple click sound (base64 or URL) - Using a placeholder beep approach for simplicity or an Audio object if assets existed.
        // Since we can't upload assets, we skip real audio file implementation but leave the hook ready.
        // Alternatively, use Web Audio API for a simple synthetic click.
    }, []);

    const playClickSound = () => {
        if (!settings.soundEnabled) return;
        // Simple synth click
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
    };

    const handleIncrement = (e: React.MouseEvent | React.TouchEvent) => {
        setIsPressed(true);
        const nextCount = count + 1;
        setCount(nextCount);
        
        setProfile(p => ({ ...p, totalCount: p.totalCount + 1 }));
        
        if (settings.vibration && navigator.vibrate) {
            navigator.vibrate(20); // Sharper vibration
        }

        playClickSound();
        
        // Ripple Effect
        // Get coordinates
        let clientX, clientY;
        if ('touches' in e) {
             clientX = e.touches[0].clientX;
             clientY = e.touches[0].clientY;
        } else {
             clientX = (e as React.MouseEvent).clientX;
             clientY = (e as React.MouseEvent).clientY;
        }

        // We need coordinates relative to the button center effectively or just use random for visual flair inside the container
        // Let's just add a ripple object
        const newRipple = { id: Date.now(), x: clientX, y: clientY };
        setRipples(prev => [...prev, newRipple]);
        setTimeout(() => {
            setRipples(prev => prev.filter(r => r.id !== newRipple.id));
        }, 600);

        setTimeout(() => setIsPressed(false), 100);
    };

    const handleReset = () => {
        setIsResetModalOpen(true);
    };

    const confirmReset = () => {
        setCount(0);
        setIsResetModalOpen(false);
    };

    return (
        <div className="flex flex-col h-full overflow-y-auto custom-scroll w-full bg-[#000] relative overflow-hidden rtl font-sans bg-transparent">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.04] mix-blend-overlay pointer-events-none z-0" />
            <div className="absolute top-[10%] left-[20%] w-[50vw] h-[50vw] bg-[var(--theme-accent)]/10 rounded-full blur-[100px] pointer-events-none mix-blend-screen z-0" />
            
            {/* Header / Selector */}
            <div className="flex justify-between items-center px-6 pt-12 pb-6 relative z-10">
                <button 
                    onClick={handleReset}
                    className="w-12 h-12 rounded-3xl bg-[var(--card-bg)]  shadow-[0_15px_30px_-5px_rgba(0,0,0,0.5),inset_0_1px_2px_rgba(255,255,255,0.05)] border border-[var(--card-border)] flex items-center justify-center text-[var(--card-text-muted)] hover:bg-gray-50 dark:hover:bg-zinc-800 hover:text-red-400 transition-all hover:scale-105 active:scale-95 group"
                >
                    <svg className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                </button>

                <button 
                    onClick={() => setIsDhikrModalOpen(true)}
                    className="px-6 py-3 bg-gradient-to-r from-white/[0.02] to-white/[0.05]  shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5),inset_0_1px_2px_rgba(255,255,255,0.05)] border border-[var(--card-border)] rounded-full flex items-center gap-3 max-w-[250px] hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all hover:scale-105 active:scale-95 group"
                >
                    <span className="text-sm md:text-base font-bold text-[var(--card-text-muted)] group-hover:text-gray-900 dark:hover:text-white truncate font-amiri tracking-wide">{currentDhikr.name}</span>
                    <div className="w-6 h-6 rounded-full bg-[var(--theme-accent)]/20 flex items-center justify-center">
                        <svg className="w-3 h-3 text-[var(--theme-accent)] group-hover:translate-y-[2px] transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" /></svg>
                    </div>
                </button>

                <div className="w-12"></div> {/* Spacer */}
            </div>

            {/* Main Click Area */}
            <div className="flex-1 flex flex-col items-center justify-center relative perspective-1000">
                {/* Decorative Background Rings */}
                <div className={`absolute w-[70vw] h-[70vw] max-w-[400px] max-h-[400px] border border-[var(--theme-accent)]/10 rounded-full transition-all duration-500 ease-out ${isPressed ? 'scale-90 opacity-80 border-[var(--theme-accent)]/30' : 'scale-100 opacity-50'}`} style={{ boxShadow: isPressed ? 'inset 0 0 50px rgba(var(--theme-accent-rgb), 0.1)' : 'none' }}></div>
                <div className={`absolute w-[85vw] h-[85vw] max-w-[500px] max-h-[500px] border border-[var(--card-border)] rounded-full transition-transform duration-700 ease-out ${isPressed ? 'scale-95' : 'scale-100'}`}></div>
                
                {/* Main Button */}
                <div 
                    onClick={handleIncrement}
                    className="relative w-[50vw] h-[50vw] max-w-[280px] max-h-[280px] cursor-pointer select-none touch-none group transform-style-3d transition-transform duration-500 hover:rotate-x-6 hover:-rotate-y-6"
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                >
                     {/* The Button Body */}
                     <div className={`absolute inset-0 rounded-full bg-gradient-to-br from-[#0a0a0a] to-[#020202] shadow-[0_30px_60px_rgba(0,0,0,0.8),inset_0_2px_20px_rgba(255,255,255,0.05)] border border-[var(--card-border)] flex flex-col items-center justify-center transition-all duration-150 z-20 overflow-hidden transform-style-3d ${isPressed ? 'scale-95 shadow-[0_10px_20px_rgba(0,0,0,0.5),inset_0_5px_30px_rgba(0,0,0,0.8)] border-[var(--card-border)]' : 'scale-100 group-hover:border-gray-200 dark:hover:border-zinc-700'}`}>
                        
                        {/* Ripple Rendering */}
                        {ripples.map(r => (
                            <span 
                                key={r.id}
                                className="absolute bg-[var(--theme-accent)]/20 rounded-full animate-[ping_0.8s_ease-out_forwards] pointer-events-none"
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    left: 0,
                                    top: 0,
                                }}
                            />
                        ))}

                        <span className={`text-7xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/50 font-mono tracking-tighter relative z-10 transition-transform duration-100 transform translate-z-20 drop-shadow-xl ${isPressed ? 'scale-90' : 'scale-100'}`}>{formatNumber(count)}</span>
                        <div className="flex flex-col items-center gap-1 mt-4 relative z-10 transform translate-z-10">
                            <span className="w-1 h-1 rounded-full bg-[var(--theme-accent)] shadow-[0_0_10px_var(--theme-accent-glow)] mb-1"></span>
                            <span className="text-[10px] text-[var(--theme-accent)]/80 uppercase tracking-[0.4em] font-black drop-shadow-md">اضغط للتسبيح</span>
                        </div>
                        
                        {/* Inner Glow */}
                        <div className={`absolute inset-0 bg-gradient-to-t from-[var(--theme-accent)]/20 to-transparent blur-3xl transition-opacity duration-300 pointer-events-none ${isPressed ? 'opacity-100' : 'opacity-0'}`}></div>
                     </div>
                </div>
            </div>

            {/* Total Stats */}
            <div className="pb-28 pt-8 text-center relative z-10 flex flex-col items-center">
                <p className="text-[10px] text-[var(--card-text-muted)] mb-3 uppercase tracking-[0.3em] font-black">مجموع تسبيحاتك الكلي</p>
                <div className="inline-flex items-center gap-4 px-6 py-3 bg-[var(--theme-primary)]/80  rounded-3xl border border-[var(--card-border)] shadow-[0_15px_30px_-5px_rgba(0,0,0,0.5),inset_0_1px_2px_rgba(255,255,255,0.05)] transform hover:-translate-y-1 transition-transform duration-300">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--theme-accent)]/20 to-transparent flex items-center justify-center border border-[var(--theme-accent)]/20 shadow-inner">
                        <svg className="w-4 h-4 text-[var(--theme-accent)]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                    </div>
                    <p className="text-xl md:text-2xl font-black text-[var(--card-text)] tabular-nums tracking-wide">{formatNumber(profile.totalCount)}</p>
                </div>
            </div>

            <Modal isOpen={isDhikrModalOpen} onClose={() => setIsDhikrModalOpen(false)} title="اختر الذكر">
                <div className="space-y-2">
                    {dhikrList.map(d => (
                        <button 
                            key={d.id} 
                            onClick={() => { setCurrentDhikr(d); setCount(0); setIsDhikrModalOpen(false); }}
                            className={`w-full p-4 rounded-3xl text-right font-bold transition-all flex justify-between items-center shadow-[0_15px_35px_-5px_rgba(0,0,0,0.6),inset_0_1px_3px_rgba(255,255,255,0.03)]  border-none ${currentDhikr.id === d.id ? 'bg-theme-accent text-[var(--card-text)]' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] hover:bg-gray-50 dark:hover:bg-zinc-800'}`}
                        >
                            <span className="text-sm">{d.name}</span>
                            {currentDhikr.id === d.id && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>}
                        </button>
                    ))}
                </div>
            </Modal>

            {/* Reset Confirmation Modal */}
            <Modal isOpen={isResetModalOpen} onClose={() => setIsResetModalOpen(false)} title="تصفير العداد">
                <div className="space-y-6 p-2 text-center">
                    <p className="text-[var(--card-text-muted)] text-lg">هل أنت متأكد من تصفير العداد؟</p>
                    <div className="grid grid-cols-2 gap-4">
                        <button 
                            onClick={() => setIsResetModalOpen(false)}
                            className="w-full py-4 bg-[var(--card-bg)] border-none shadow-[0_15px_35px_-5px_rgba(0,0,0,0.6),inset_0_1px_3px_rgba(255,255,255,0.03)]  text-[var(--card-text)] rounded-3xl font-bold hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all"
                        >
                            إلغاء
                        </button>
                        <button 
                            onClick={confirmReset}
                            className="w-full py-4 bg-rose-500/20 border-none shadow-[0_15px_35px_-5px_rgba(0,0,0,0.6),inset_0_1px_3px_rgba(255,255,255,0.03)]  text-rose-400 rounded-3xl font-bold hover:bg-rose-500/30 transition-all"
                        >
                            تصفير
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default CounterTab;
