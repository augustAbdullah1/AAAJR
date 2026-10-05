import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import type { Dhikr } from '../../types';

interface BeadSliderTasbihProps {
    localCount: number;
    goal: number;
    onIncrement: () => void;
    formatNumber: (num: number) => string;
    isFocusMode: boolean;
    selectedDhikr: Dhikr;
    currentDaySessions: number;
    dhikrs: Dhikr[];
}

// Organic physical sound synthesiser using Web Audio API
const playBeadClickSound = (isMuted: boolean, type: 'wood' | 'turquoise' | 'amber') => {
    if (isMuted) return;
    try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) return;
        const ctx = new AudioContextClass();
        
        // Principal resonant body
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        // Custom tuning depending on material
        let startFreq = 1100;
        let endFreq = 220;
        let decayTime = 0.08;
        let volume = 0.25;
        let noiseLevel = 0.12;

        if (type === 'turquoise') {
            startFreq = 1600;
            endFreq = 350;
            decayTime = 0.06;
            volume = 0.2;
            noiseLevel = 0.18; // brighter clink
        } else if (type === 'amber') {
            startFreq = 1350;
            endFreq = 280;
            decayTime = 0.07;
            volume = 0.22;
            noiseLevel = 0.14;
        }

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + decayTime);
        
        gain.gain.setValueAtTime(volume, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + decayTime + 0.02);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + decayTime + 0.03);
        
        // High-frequency transient impact sound (clicking noise)
        const bufferSize = ctx.sampleRate * 0.015; // 15ms of noise
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        
        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(noiseLevel, ctx.currentTime);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.012);
        
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(type === 'turquoise' ? 4500 : 3500, ctx.currentTime);
        
        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        
        noise.start();
    } catch (e) {
        // Safe fallback
    }
};

export const BeadSliderTasbih: React.FC<BeadSliderTasbihProps> = ({
    localCount,
    goal,
    onIncrement,
    formatNumber,
    isFocusMode,
    selectedDhikr,
    currentDaySessions,
    dhikrs,
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [containerWidth, setContainerWidth] = useState(340);
    const [beadType, setBeadType] = useState<'wood' | 'turquoise' | 'amber'>('wood');
    const [isMuted, setIsMuted] = useState(false);
    
    // Physical elastic displacement array for chain reaction bounces
    const [beadBounces, setBeadBounces] = useState<number[]>(new Array(10).fill(0));

    // Dynamic width observer for perfect responsiveness on all phone sizes
    useEffect(() => {
        if (!containerRef.current) return;
        
        const updateWidth = () => {
            if (containerRef.current) {
                setContainerWidth(containerRef.current.getBoundingClientRect().width);
            }
        };

        updateWidth();
        const observer = new ResizeObserver(updateWidth);
        observer.observe(containerRef.current);

        return () => observer.disconnect();
    }, []);

    const totalBeads = 10;
    const currentBeadIndex = localCount % totalBeads;
    
    // Precision design values
    const beadSize = 38; 
    const spacing = 28; 

    // Handle physical impact chain-reaction and vibration
    useEffect(() => {
        if (localCount === 0) return;

        // Play procedural acoustic clink sound
        playBeadClickSound(isMuted, beadType);

        // Haptic feedback
        if ('vibrate' in navigator) {
            if (currentBeadIndex === 0) {
                // Complete cycle vibration pattern
                navigator.vibrate([25, 40, 15]);
            } else {
                navigator.vibrate(18);
            }
        }

        // Kinetic impact bounce calculation:
        // When a bead slides left, the ones on the left absorb the kinetic impact and bounce leftwards slightly.
        // When a cycle wraps around and beads move right, they slam into the right pack.
        const direction = currentBeadIndex === 0 ? 1 : -1;
        const newBounces = new Array(totalBeads).fill(0);
        
        if (direction === -1) {
            // Impact traveling left
            const activeIdx = currentBeadIndex - 1;
            for (let i = 0; i <= activeIdx; i++) {
                // Diminishing impact as we go further left
                const distanceFactor = Math.max(0, 1 - (activeIdx - i) * 0.25);
                newBounces[i] = -8 * distanceFactor;
            }
        } else {
            // Wrapping around, impact traveling right to reset pack
            for (let i = 0; i < totalBeads; i++) {
                const distanceFactor = Math.max(0, 1 - (i) * 0.15);
                newBounces[i] = 8 * distanceFactor;
            }
        }

        setBeadBounces(newBounces);

        // Natural decay of kinetic energy back to resting state
        const timer = setTimeout(() => {
            setBeadBounces(new Array(totalBeads).fill(0));
        }, 180);

        return () => clearTimeout(timer);
    }, [localCount]);

    const dhikrIndex = dhikrs.findIndex(d => d.id === selectedDhikr.id) + 1;

    // Premium styling config for the bead materials
    const beadStyles = {
        wood: {
            name: "عُود صندل فاخر",
            bg: "radial-gradient(circle at 35% 35%, rgba(255, 235, 205, 0.45) 0%, rgba(139, 90, 43, 0.25) 30%, rgba(90, 50, 15, 0.95) 85%, rgba(30, 15, 2, 1) 100%)",
            shadow: "inset -4px -4px 10px rgba(0,0,0,0.9), inset 4px 4px 8px rgba(255,255,255,0.25), 0 8px 16px rgba(0,0,0,0.6)",
            grainOpacity: 0.18,
            ringColor: "border-amber-600/40",
            glow: "bg-amber-900/10"
        },
        turquoise: {
            name: "فيروز نيشابوري",
            bg: "radial-gradient(circle at 35% 35%, rgba(255, 255, 255, 0.6) 0%, rgba(56, 189, 248, 0.3) 25%, rgba(13, 148, 136, 0.9) 75%, rgba(4, 47, 46, 1) 100%)",
            shadow: "inset -4px -4px 12px rgba(0,0,0,0.8), inset 4px 4px 10px rgba(255,255,255,0.5), 0 8px 16px rgba(0,0,0,0.5)",
            grainOpacity: 0.3, // veins/marbling
            ringColor: "border-teal-300/40",
            glow: "bg-teal-500/10"
        },
        amber: {
            name: "كهرمان عسلي",
            bg: "radial-gradient(circle at 35% 35%, rgba(255, 253, 220, 0.7) 0%, rgba(245, 158, 11, 0.4) 20%, rgba(180, 83, 9, 0.85) 75%, rgba(69, 26, 3, 1) 100%)",
            shadow: "inset -3px -3px 10px rgba(0,0,0,0.85), inset 4px 4px 12px rgba(255,255,255,0.45), 0 8px 16px rgba(0,0,0,0.55)",
            grainOpacity: 0.12,
            ringColor: "border-amber-400/50",
            glow: "bg-amber-500/10"
        }
    };

    return (
        <div className="w-full flex flex-col items-center justify-center select-none rtl">
            {/* Realism Control Tray - Choice of Bead Materials & Mute */}
            {!isFocusMode && (
                <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 mb-6 bg-white/5 dark:bg-zinc-900/40 border border-white/10 dark:border-white/[0.04] px-4 py-2 rounded-full backdrop-blur-xl shadow-lg"
                >
                    <div className="flex gap-1.5 border-l border-white/10 pl-3">
                        {(['wood', 'turquoise', 'amber'] as const).map((type) => (
                            <button
                                key={type}
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(10);
                                    setBeadType(type);
                                }}
                                className={`px-3 py-1 rounded-full text-[10px] font-black transition-all cursor-pointer ${beadType === type ? 'bg-[var(--theme-accent)] text-black font-extrabold shadow-md' : 'text-zinc-400 hover:text-white bg-transparent'}`}
                            >
                                {type === 'wood' ? 'عُود' : type === 'turquoise' ? 'فيروز' : 'كهرمان'}
                            </button>
                        ))}
                    </div>

                    <button 
                        onClick={() => setIsMuted(!isMuted)}
                        className="text-zinc-400 hover:text-white transition-colors cursor-pointer p-0.5"
                        title={isMuted ? "تشغيل صوت الطقطقة" : "كتم الصوت"}
                    >
                        {isMuted ? <VolumeX size={14} className="text-red-400" /> : <Volume2 size={14} />}
                    </button>
                </motion.div>
            )}

            {/* Gesture Prompt */}
            {!isFocusMode && (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.4 }}
                    className="flex flex-col items-center gap-1 mb-6"
                >
                    <span className="text-[9px] font-black text-zinc-400 uppercase tracking-widest text-center">
                        اضغط في أي مكان على الشاشة أو اسحب الخرز مباشرة للتسبيح
                    </span>
                </motion.div>
            )}

            {/* Physical Frame of the Tasbih */}
            <div 
                onClick={(e) => {
                    // Tap anywhere in zone to increment
                    e.preventDefault();
                    onIncrement();
                }}
                className="w-full max-w-sm px-4 py-10 flex flex-col items-center justify-center outline-none bg-transparent relative cursor-pointer group"
                id="bead-slider-touch-zone"
            >
                {/* Immersive radial ambient light behind active slide area */}
                <div className={`absolute inset-x-8 h-20 rounded-full blur-2xl pointer-events-none opacity-30 group-hover:opacity-60 transition-all duration-700 ${beadStyles[beadType].glow}`} />

                {/* Outer Wooden/Metallic Frame Rails resembling a premium physical handheld frame */}
                <div className="w-full relative py-6 px-1 rounded-3xl bg-gradient-to-b from-zinc-900/80 via-black/40 to-zinc-900/80 border border-white/[0.05] shadow-[0_20px_40px_rgba(0,0,0,0.7)] flex items-center">
                    
                    {/* Left and Right Decorative Handcrafted Silver Caps/Minarets (مآذن المسبحة) */}
                    <div className="absolute left-[-6px] top-1/2 -translate-y-1/2 w-4 h-10 rounded-r-md bg-gradient-to-r from-yellow-600/90 via-amber-300 to-yellow-600/90 border border-white/20 shadow-[0_2px_8px_rgba(0,0,0,0.6)] flex flex-col justify-between items-center py-1 z-20">
                        <div className="w-2.5 h-1 rounded-full bg-zinc-900/60" />
                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
                        <div className="w-2.5 h-1 rounded-full bg-zinc-900/60" />
                    </div>

                    <div className="absolute right-[-6px] top-1/2 -translate-y-1/2 w-4 h-10 rounded-l-md bg-gradient-to-l from-yellow-600/90 via-amber-300 to-yellow-600/90 border border-white/20 shadow-[0_2px_8px_rgba(0,0,0,0.6)] flex flex-col justify-between items-center py-1 z-20">
                        <div className="w-2.5 h-1 rounded-full bg-zinc-900/60" />
                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
                        <div className="w-2.5 h-1 rounded-full bg-zinc-900/60" />
                    </div>

                    {/* Left Silk Decorative Tassel (الشرابة الإسلامية الفاخرة) */}
                    <div className="absolute right-[-14px] top-1/2 -translate-y-1/2 flex items-center z-10 pointer-events-none">
                        <div className="w-2 h-4 rounded-l bg-gradient-to-r from-amber-700 to-amber-900" />
                        {/* Woven Silk Strands */}
                        <div className="flex flex-col gap-[1px] justify-center ml-[-2px]">
                            <div className="w-4 h-[2px] bg-amber-500 rounded-full opacity-80" />
                            <div className="w-6 h-[2px] bg-amber-600 rounded-full" />
                            <div className="w-5 h-[2px] bg-yellow-600 rounded-full opacity-90" />
                            <div className="w-6 h-[2px] bg-amber-600 rounded-full" />
                            <div className="w-4 h-[2px] bg-amber-500 rounded-full opacity-80" />
                        </div>
                    </div>

                    {/* The String (خيط حريري مبروم سميك) */}
                    <div className="absolute left-3 right-3 h-[4px] bg-gradient-to-b from-zinc-600 via-amber-900 to-zinc-950 rounded-full opacity-90 shadow-inner z-10" />

                    {/* Thread Pattern Details */}
                    <div className="absolute left-3 right-3 h-[4px] bg-repeat-x bg-[size:6px_4px] opacity-25 z-10" style={{ backgroundImage: 'linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%, #000), linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%, #000)' }} />

                    {/* Inner Rail Slider Chamber */}
                    <div 
                        ref={containerRef}
                        className="w-full h-14 relative flex items-center justify-between z-10 overflow-visible"
                    >
                        {/* The Actual Sliding Beads */}
                        {Array.from({ length: totalBeads }).map((_, idx) => {
                            const isLeft = idx < currentBeadIndex;
                            const activeBounce = beadBounces[idx] || 0;
                            
                            // Precision X Coordinate positioning
                            let targetX = 0;
                            if (isLeft) {
                                // Packed to the left side
                                targetX = idx * spacing;
                            } else {
                                // Packed to the right side
                                targetX = containerWidth - beadSize - (totalBeads - 1 - idx) * spacing;
                            }

                            // Add the bounce dynamic physics multiplier
                            const totalX = targetX + activeBounce;

                            return (
                                <motion.div
                                    key={`bead-realistic-${idx}`}
                                    animate={{ x: totalX }}
                                    transition={{
                                        type: "spring",
                                        stiffness: isLeft && idx === currentBeadIndex - 1 ? 280 : 190, // higher stiffness for immediate kinetic release
                                        damping: 18, // slightly bouncy feel for realism
                                        mass: 1.15
                                    }}
                                    className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full pointer-events-none select-none"
                                    style={{
                                        width: `${beadSize}px`,
                                        height: `${beadSize}px`,
                                        background: beadStyles[beadType].bg,
                                        boxShadow: beadStyles[beadType].shadow,
                                    }}
                                >
                                    {/* Traditional Metallic Silver/Gold Caps on the thread holes (حلقات ثقب الخيط) */}
                                    <div className={`absolute top-1/2 left-0 -translate-y-1/2 w-1.5 h-3 border-r border-y ${beadStyles[beadType].ringColor} rounded-r bg-zinc-900/80`} />
                                    <div className={`absolute top-1/2 right-0 -translate-y-1/2 w-1.5 h-3 border-l border-y ${beadStyles[beadType].ringColor} rounded-l bg-zinc-900/80`} />

                                    {/* Highly-realistic Specular Lens Flare/Reflection (انعكاس بريق الضوء الشمسي ثلاثي الأبعاد) */}
                                    <div className="absolute top-1.5 left-2.5 w-2 h-1.5 bg-white/50 rounded-full rotate-[-25deg] blur-[0.4px]" />
                                    
                                    {/* Rim reflection (الضوء المنعكس من الأطراف) */}
                                    <div className="absolute bottom-1 right-2.5 w-3 h-1 bg-white/15 rounded-full blur-[0.8px]" />

                                    {/* Mineral Veins / Wood Grain overlays to simulate physical texture */}
                                    <div 
                                        className="absolute inset-0.5 rounded-full overflow-hidden pointer-events-none mix-blend-overlay"
                                        style={{
                                            opacity: beadStyles[beadType].grainOpacity,
                                            backgroundImage: beadType === 'turquoise' 
                                                ? 'radial-gradient(ellipse at center, transparent 30%, #000 100%), repeating-linear-gradient(45deg, #0f172a 0px, #0f172a 1px, transparent 1px, transparent 10px)'
                                                : 'repeating-radial-gradient(circle at 10% 10%, #fff 0px, #fff 1px, transparent 1px, transparent 6px)'
                                        }}
                                    />

                                    {/* Internal deep glow for turquoise and amber translucency */}
                                    {beadType !== 'wood' && (
                                        <div className="absolute inset-2 rounded-full bg-white/5 blur-[2px] pointer-events-none" />
                                    )}
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Bottom Panel: Precision Metrics with elegant design */}
            <div className="w-full max-w-sm mt-4 flex flex-col items-center">
                {/* Bead Material Name Display */}
                {!isFocusMode && (
                    <motion.span 
                        key={beadType}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 0.6, scale: 1 }}
                        className="text-[10px] font-bold text-[var(--theme-accent)] uppercase tracking-widest bg-[var(--theme-accent)]/5 border border-[var(--theme-accent)]/10 px-3 py-1 rounded-full mb-4"
                    >
                        خامة الخرز: {beadStyles[beadType].name}
                    </motion.span>
                )}

                {/* Real-time Counters */}
                <div className="flex items-baseline gap-3.5 text-start">
                    <AnimatePresence mode="popLayout">
                        <motion.span 
                            key={localCount}
                            initial={{ opacity: 0, scale: 0.8, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 1.2, y: -15, filter: 'blur(4px)' }}
                            transition={{ type: "spring", stiffness: 350, damping: 20 }}
                            className="text-6xl font-black font-mono tracking-tighter text-[var(--card-text)] drop-shadow-md"
                        >
                            {formatNumber(localCount)}
                        </motion.span>
                    </AnimatePresence>
                    <span className="text-3xl font-light text-zinc-600 font-sans">|</span>
                    <span className="text-3xl font-black font-mono text-zinc-500">
                        {formatNumber(goal)}
                    </span>
                </div>

                {/* Subtext description e.g. "الذكر رقم 1 من 27" */}
                <span className="text-[11px] font-black text-zinc-500 mt-2">
                    الذكر رقم {formatNumber(dhikrIndex)} من {formatNumber(dhikrs.length)}
                </span>

                {/* Micro Progress Indicator line at the very bottom */}
                <div className="w-48 h-1 bg-zinc-900/60 border border-white/[0.02] rounded-full mt-6 overflow-hidden">
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min((localCount / goal) * 100, 100)}%` }}
                        className="h-full bg-gradient-to-r from-[var(--theme-accent)]/50 to-[var(--theme-accent)] shadow-[0_0_8px_var(--theme-accent)]"
                        transition={{ type: "spring", stiffness: 100, damping: 20 }}
                    />
                </div>
            </div>
        </div>
    );
};
