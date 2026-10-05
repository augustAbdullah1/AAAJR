import React, { useState, useEffect, useRef } from 'react';
import useLocalStorage from '../../hooks/useLocalStorage';
import type { Dhikr, Profile, Settings } from '../../types';
import { INITIAL_DHIKR_LIST } from '../../constants';
import Modal from '../ui/Modal';
import { useNumberFormatter } from '../../translations';
import { ArrowRight } from 'lucide-react';

interface TasbihTabProps {
  onBack?: () => void;
  settings: Settings;
  setSettings?: React.Dispatch<React.SetStateAction<Settings>>;
  onCountChange?: (count: number) => void;
  profile?: Profile;
  setProfile?: React.Dispatch<React.SetStateAction<Profile>>;
  setIsTabBarVisible?: (visible: boolean) => void;
}

export const TasbihTab: React.FC<TasbihTabProps> = ({ 
  onBack, 
  settings, 
  setSettings, 
  onCountChange, 
  profile, 
  setProfile,
  setIsTabBarVisible 
}) => {
  const formatNumber = useNumberFormatter(settings);
  const [count, setCount] = useLocalStorage('counter', 0);
  const [dhikrList] = useLocalStorage<Dhikr[]>('dhikrList', INITIAL_DHIKR_LIST);
  const [currentDhikr, setCurrentDhikr] = useLocalStorage<Dhikr>(
    'currentDhikr', 
    dhikrList[0] || {
      id: 1,
      name: 'سبحان الله',
      arabic: 'سبحان الله',
      benefit: 'عظيم الأجر والمثوبة',
      count: 0,
      goal: 33
    }
  );
  const [isDhikrModalOpen, setIsDhikrModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  
  // Visual feedback state
  const [isPressed, setIsPressed] = useState(false);
  const [ripples, setRipples] = useState<{id: number, x: number, y: number}[]>([]);

  const isEnglish = settings.language === 'en';

  const playClickSound = () => {
    if (!settings.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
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
    } catch {
      // Audio context ignored if disabled
    }
  };

  const handleIncrement = (e: React.MouseEvent | React.TouchEvent) => {
    setIsPressed(true);
    const nextCount = count + 1;
    setCount(nextCount);
    
    if (onCountChange) {
      onCountChange(nextCount);
    }
    
    if (setProfile) {
      setProfile(p => ({ ...p, totalCount: (p.totalCount || 0) + 1 }));
    }
    
    if (settings.vibration && navigator.vibrate) {
      navigator.vibrate(20); // Sharper vibration
    }

    playClickSound();
    
    // Ripple Effect Coordinates
    let clientX, clientY;
    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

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

  const totalLifetimeCount = profile?.totalCount || 0;

  return (
    <div className="flex flex-col h-full overflow-y-auto custom-scroll w-full bg-transparent relative overflow-hidden rtl font-sans min-h-[90vh]">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.04] mix-blend-overlay pointer-events-none z-0" />
      <div className="absolute top-[10%] left-[20%] w-[50vw] h-[50vw] bg-[var(--theme-accent)]/10 rounded-full blur-[100px] pointer-events-none mix-blend-screen z-0" />
      
      {/* Header / Selector */}
      <div className="flex justify-between items-center px-4 sm:px-6 pt-8 pb-4 relative z-10 max-w-lg mx-auto w-full">
        <button 
          onClick={handleReset}
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl sm:rounded-3xl bg-[var(--card-bg)] shadow-[0_15px_30px_-5px_rgba(0,0,0,0.5),inset_0_1px_2px_rgba(255,255,255,0.05)] border border-[var(--card-border)] flex items-center justify-center text-[var(--card-text-muted)] hover:bg-gray-50 dark:hover:bg-zinc-800 hover:text-red-400 transition-all hover:scale-105 active:scale-95 group cursor-pointer"
          title={isEnglish ? "Reset counter" : "تصفير العداد"}
        >
          <svg className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>

        <button 
          onClick={() => setIsDhikrModalOpen(true)}
          className="px-5 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-white/[0.02] to-white/[0.05] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5),inset_0_1px_2px_rgba(255,255,255,0.05)] border border-[var(--card-border)] rounded-full flex items-center gap-2.5 sm:gap-3 max-w-[250px] hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all hover:scale-105 active:scale-95 group cursor-pointer"
        >
          <span className="text-sm md:text-base font-bold text-[var(--card-text)] group-hover:text-amber-500 dark:group-hover:text-amber-300 truncate font-amiri tracking-wide">
            {currentDhikr.name || currentDhikr.arabic}
          </span>
          <div className="w-6 h-6 rounded-full bg-[var(--theme-accent)]/20 flex items-center justify-center shrink-0">
            <svg className="w-3 h-3 text-[var(--theme-accent)] group-hover:translate-y-[2px] transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </button>

        {onBack ? (
          <button 
            onClick={onBack}
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl sm:rounded-3xl bg-[var(--card-bg)] shadow-[0_15px_30px_-5px_rgba(0,0,0,0.5),inset_0_1px_2px_rgba(255,255,255,0.05)] border border-[var(--card-border)] flex items-center justify-center text-[var(--card-text-muted)] hover:bg-gray-50 dark:hover:bg-zinc-800 hover:text-white transition-all hover:scale-105 active:scale-95 group cursor-pointer"
            title={isEnglish ? "Back" : "رجوع"}
          >
            <ArrowRight className="w-5 h-5 rtl:rotate-0 ltr:rotate-180" />
          </button>
        ) : (
          <div className="w-11 sm:w-12"></div>
        )}
      </div>

      {/* Main Click Area */}
      <div className="flex-1 flex flex-col items-center justify-center relative perspective-1000 py-6 my-auto">
        {/* Decorative Background Rings */}
        <div 
          className={`absolute w-[70vw] h-[70vw] max-w-[360px] max-h-[360px] sm:max-w-[400px] sm:max-h-[400px] border border-[var(--theme-accent)]/10 rounded-full transition-all duration-500 ease-out ${
            isPressed ? 'scale-90 opacity-80 border-[var(--theme-accent)]/30' : 'scale-100 opacity-50'
          }`} 
          style={{ boxShadow: isPressed ? 'inset 0 0 50px rgba(var(--theme-accent-rgb, 245, 158, 11), 0.1)' : 'none' }}
        />
        <div 
          className={`absolute w-[85vw] h-[85vw] max-w-[460px] max-h-[460px] sm:max-w-[500px] sm:max-h-[500px] border border-[var(--card-border)] rounded-full transition-transform duration-700 ease-out ${
            isPressed ? 'scale-95' : 'scale-100'
          }`}
        />
        
        {/* Main Button */}
        <div 
          onClick={handleIncrement}
          className="relative w-[54vw] h-[54vw] max-w-[260px] max-h-[260px] sm:max-w-[280px] sm:max-h-[280px] cursor-pointer select-none touch-none group transform-style-3d transition-transform duration-500 hover:rotate-x-6 hover:-rotate-y-6 active:scale-95"
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          {/* The Button Body */}
          <div className={`absolute inset-0 rounded-full bg-gradient-to-br from-[#0e1017] via-[#08090d] to-[#020202] shadow-[0_30px_60px_rgba(0,0,0,0.85),inset_0_2px_20px_rgba(255,255,255,0.06)] border border-[var(--card-border)] flex flex-col items-center justify-center transition-all duration-150 z-20 overflow-hidden transform-style-3d ${
            isPressed ? 'scale-95 shadow-[0_10px_20px_rgba(0,0,0,0.5),inset_0_5px_30px_rgba(0,0,0,0.8)] border-[var(--card-border)]' : 'scale-100 group-hover:border-amber-500/40'
          }`}>
            
            {/* Ripple Rendering */}
            {ripples.map(r => (
              <span 
                key={r.id}
                className="absolute bg-[var(--theme-accent)]/25 rounded-full animate-[ping_0.8s_ease-out_forwards] pointer-events-none"
                style={{
                  width: '100%',
                  height: '100%',
                  left: 0,
                  top: 0,
                }}
              />
            ))}

            <span className={`text-6xl sm:text-7xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-white/90 to-white/50 font-mono tracking-tighter relative z-10 transition-transform duration-100 transform translate-z-20 drop-shadow-xl ${
              isPressed ? 'scale-90' : 'scale-100'
            }`}>
              {formatNumber(count)}
            </span>
            
            <div className="flex flex-col items-center gap-1 mt-3 sm:mt-4 relative z-10 transform translate-z-10">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--theme-accent)] shadow-[0_0_10px_var(--theme-accent-glow,rgba(245,158,11,0.6))] mb-0.5"></span>
              <span className="text-[11px] sm:text-xs text-[var(--theme-accent)] font-bold uppercase tracking-[0.35em] drop-shadow-md">
                {isEnglish ? 'Tap to Dhikr' : 'اضغط للتسبيح'}
              </span>
            </div>
            
            {/* Inner Glow */}
            <div className={`absolute inset-0 bg-gradient-to-t from-[var(--theme-accent)]/20 to-transparent blur-3xl transition-opacity duration-300 pointer-events-none ${
              isPressed ? 'opacity-100' : 'opacity-0'
            }`}></div>
          </div>
        </div>
      </div>

      {/* Total Stats */}
      <div className="pb-32 pt-4 text-center relative z-10 flex flex-col items-center">
        <p className="text-[11px] sm:text-xs text-[var(--card-text-muted)] mb-2.5 uppercase tracking-[0.25em] font-bold">
          {isEnglish ? 'Total Lifetime Tasbih' : 'مجموع تسبيحاتك الكلي'}
        </p>
        <div className="inline-flex items-center gap-3.5 px-5 py-2.5 bg-[var(--theme-primary)]/80 rounded-3xl border border-[var(--card-border)] shadow-[0_15px_30px_-5px_rgba(0,0,0,0.5),inset_0_1px_2px_rgba(255,255,255,0.05)] transform hover:-translate-y-0.5 transition-transform duration-300">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[var(--theme-accent)]/20 to-transparent flex items-center justify-center border border-[var(--theme-accent)]/20 shadow-inner shrink-0">
            <svg className="w-3.5 h-3.5 text-[var(--theme-accent)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <p className="text-lg sm:text-xl font-black text-[var(--card-text)] tabular-nums tracking-wide">
            {formatNumber(totalLifetimeCount)}
          </p>
        </div>
      </div>

      {/* Dhikr Selector Modal */}
      <Modal isOpen={isDhikrModalOpen} onClose={() => setIsDhikrModalOpen(false)} title={isEnglish ? "Select Dhikr" : "اختر الذكر"}>
        <div className="space-y-2 max-h-[60vh] overflow-y-auto no-scrollbar">
          {dhikrList.map(d => (
            <button 
              key={d.id} 
              onClick={() => { setCurrentDhikr(d); setCount(0); setIsDhikrModalOpen(false); }}
              className={`w-full p-4 rounded-2xl text-right font-bold transition-all flex justify-between items-center shadow-[0_10px_25px_-5px_rgba(0,0,0,0.4),inset_0_1px_2px_rgba(255,255,255,0.03)] border-none cursor-pointer ${
                currentDhikr.id === d.id 
                  ? 'bg-amber-500/20 border border-amber-500/40 text-amber-400 font-bold' 
                  : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] hover:bg-gray-50 dark:hover:bg-zinc-800'
              }`}
            >
              <div className="flex flex-col text-start">
                <span className="text-base font-bold font-amiri text-[var(--card-text)]">{d.arabic || d.name}</span>
                {d.benefit && <span className="text-xs text-slate-500 font-normal mt-0.5">{d.benefit}</span>}
              </div>
              {currentDhikr.id === d.id && (
                <svg className="w-5 h-5 text-amber-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
          ))}
        </div>
      </Modal>

      {/* Reset Confirmation Modal */}
      <Modal isOpen={isResetModalOpen} onClose={() => setIsResetModalOpen(false)} title={isEnglish ? "Reset Counter" : "تصفير العداد"}>
        <div className="space-y-6 p-2 text-center">
          <p className="text-[var(--card-text-muted)] text-base sm:text-lg">
            {isEnglish ? "Are you sure you want to reset the counter to zero?" : "هل أنت متأكد من تصفير العداد للبدء من جديد؟"}
          </p>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <button 
              onClick={() => setIsResetModalOpen(false)}
              className="w-full py-3.5 bg-[var(--card-bg)] border border-[var(--card-border)] shadow-md text-[var(--card-text)] rounded-2xl font-bold hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all cursor-pointer"
            >
              {isEnglish ? "Cancel" : "إلغاء"}
            </button>
            <button 
              onClick={confirmReset}
              className="w-full py-3.5 bg-rose-500/20 border border-rose-500/30 text-rose-400 rounded-2xl font-bold hover:bg-rose-500/30 transition-all cursor-pointer"
            >
              {isEnglish ? "Reset" : "تصفير"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TasbihTab;
