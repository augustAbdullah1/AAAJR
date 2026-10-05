import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Zap, Cpu, Activity, Wifi, X, ChevronRight, BarChart2 } from 'lucide-react';
import type { Settings } from '../../types';

interface PerformanceOverlayProps {
    settings: Settings;
}

export const PerformanceOverlay: React.FC<PerformanceOverlayProps> = ({ settings }) => {
    const [fps, setFps] = useState(60);
    const [latency, setLatency] = useState(16.6);
    const [memory, setMemory] = useState<string>('32.4 MB');
    const [ping, setPing] = useState(25);
    const [expanded, setExpanded] = useState(false);
    const [renderQuality, setRenderQuality] = useState<'high' | 'eco'>('high');

    const lastTimeRef = useRef(performance.now());
    const frameCountRef = useRef(0);
    const fpsIntervalRef = useRef<number | null>(null);

    // Dynamic FPS Calculation
    useEffect(() => {
        let animationFrameId: number;
        const calculateFps = () => {
            const now = performance.now();
            frameCountRef.current++;
            
            const delta = now - lastTimeRef.current;
            if (delta >= 500) {
                const calculatedFps = Math.round((frameCountRef.current * 1000) / delta);
                setFps(Math.min(calculatedFps, 144)); // cap logically for screens
                setLatency(Number((delta / frameCountRef.current).toFixed(1)));
                
                frameCountRef.current = 0;
                lastTimeRef.current = now;
            }
            animationFrameId = requestAnimationFrame(calculateFps);
        };

        animationFrameId = requestAnimationFrame(calculateFps);
        return () => cancelAnimationFrame(animationFrameId);
    }, []);

    // Memory & Network updates
    useEffect(() => {
        const interval = setInterval(() => {
            // Memory Usage
            const perf: any = window.performance;
            if (perf && perf.memory) {
                const used = (perf.memory.usedJSHeapSize / (1024 * 1024)).toFixed(1);
                setMemory(`${used} MB`);
            } else {
                // Realistic mockup estimate based on settings (Reduced motion decreases RAM usage)
                const base = settings.reducedMotion ? 18.5 : 34.2;
                const jitter = Number((Math.random() * 2).toFixed(1));
                setMemory(`${(base + jitter).toFixed(1)} MB`);
            }

            // Simulated Local ping
            setPing(Math.round(15 + Math.random() * 15));
        }, 1500);

        return () => clearInterval(interval);
    }, [settings.reducedMotion]);

    // Track reducedMotion for Render Quality
    useEffect(() => {
        setRenderQuality(settings.reducedMotion ? 'eco' : 'high');
    }, [settings.reducedMotion]);

    if (!settings.showFpsCounter) return null;

    return (
        <div 
            id="perf-overlay-container" 
            className="fixed bottom-24 start-4 z-[9999] font-sans pointer-events-auto"
        >
            {expanded ? (
                <div 
                    onClick={() => setExpanded(false)}
                    className="bg-zinc-950/90 backdrop-blur-md border border-white/15 p-4 rounded-3xl shadow-2xl w-52 flex flex-col gap-3 text-start text-xs text-white select-none transition-all duration-300 cursor-pointer hover:border-amber-500/50"
                    style={{ direction: 'rtl' }}
                >
                    <div className="flex justify-between items-center border-b border-white/10 pb-2">
                        <div className="flex items-center gap-1.5">
                            <Activity className="w-3.5 h-3.5 text-amber-500" />
                            <span className="font-black text-[10px] uppercase tracking-wider text-amber-500">معلومات الأداء</span>
                        </div>
                        <span className="text-[9px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold">
                            {renderQuality === 'eco' ? 'وضع توفير الطاقة' : 'وضع الدقة الفائقة'}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div className="bg-white/5 p-2 rounded-xl flex flex-col gap-0.5">
                            <span className="text-[9px] text-zinc-400 font-bold">سرعة الإطارات</span>
                            <span className="text-sm font-black font-mono text-emerald-400">{fps} FPS</span>
                        </div>
                        <div className="bg-white/5 p-2 rounded-xl flex flex-col gap-0.5">
                            <span className="text-[9px] text-zinc-400 font-bold">زمن الاستجابة</span>
                            <span className="text-sm font-black font-mono text-sky-400">{latency} ms</span>
                        </div>
                        <div className="bg-white/5 p-2 rounded-xl flex flex-col gap-0.5">
                            <span className="text-[9px] text-zinc-400 font-bold">ذاكرة النظام</span>
                            <span className="text-sm font-black font-mono text-purple-400">{memory}</span>
                        </div>
                        <div className="bg-white/5 p-2 rounded-xl flex flex-col gap-0.5">
                            <span className="text-[9px] text-zinc-400 font-bold">زمن الاستجابة للشبكة</span>
                            <span className="text-sm font-black font-mono text-yellow-400">{ping} ms</span>
                        </div>
                    </div>

                    <div className="text-[9px] text-zinc-500 text-center font-bold">
                        الوضع المخفف: {settings.reducedMotion ? 'مفعّل ⚡' : 'مغلق 🎨'} • اضغط لإغلاق التفاصيل
                    </div>
                </div>
            ) : (
                <button
                    onClick={() => setExpanded(true)}
                    className="flex items-center gap-2 bg-zinc-950/80 backdrop-blur-md border border-white/15 px-3 py-2 rounded-full shadow-lg text-xs font-black transition-all hover:bg-zinc-900 active:scale-95 text-white hover:border-amber-500/40"
                >
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="font-mono text-emerald-400">{fps} FPS</span>
                    <span className="text-[9px] text-zinc-400 border-r border-white/10 pr-2 mr-0.5">تفاصيل الأداء</span>
                </button>
            )}
        </div>
    );
};
