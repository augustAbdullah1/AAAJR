import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import BackButton from './BackButton';

interface UnifiedHeaderProps {
    title: string;
    subtitle: string;
    icon: ReactNode;
    color?: string;
    rightContent?: ReactNode;
    onBack?: () => void;
}

export function UnifiedHeader({ title, subtitle, icon, color = 'var(--theme-accent)', rightContent, onBack }: UnifiedHeaderProps) {
    return (
        <motion.div 
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-[calc(100%-1.5rem)] max-w-md mx-auto sticky top-[max(env(safe-area-inset-top,0px),12px)] z-40 bg-white/95 dark:bg-[#21252d] border border-black/[0.08] dark:border-white/[0.1] dark:border-t-white/[0.18] rounded-[24px] p-3.5 flex items-center justify-between shadow-[0_4px_16px_rgba(0,0,0,0.35)] transition-all relative overflow-hidden mb-3 mt-[max(env(safe-area-inset-top,0px),8px)] shrink-0"
        >
            {/* Ambient Background Glow matching the section theme */}
            <div 
                className="absolute -right-8 -top-8 w-28 h-28 rounded-full blur-[35px] opacity-20 pointer-events-none" 
                style={{ backgroundColor: color }} 
            />
            <div 
                className="absolute -left-10 -bottom-10 w-24 h-24 rounded-full blur-[30px] opacity-10 pointer-events-none bg-indigo-500" 
            />
            
            {/* Subtle top border highlight */}
            <div className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-white/40 dark:via-white/10 to-transparent pointer-events-none" />

            <div className="flex items-center gap-3 relative z-10">
                {/* Glowing Icon Frame */}
                <div 
                    className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border relative overflow-hidden shadow-inner bg-black/[0.04] dark:bg-zinc-900/50"
                    style={{ borderColor: `${color}33`, color: color }}
                >
                    <div className="absolute inset-0 opacity-10 animate-pulse" style={{ backgroundColor: color }} />
                    <span className="relative z-10 drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]">{icon}</span>
                </div>
                
                <div className="flex flex-col items-start justify-center text-start">
                    <span 
                        className="text-[9px] font-black tracking-widest uppercase text-zinc-500 dark:text-zinc-400/80 font-mono mb-0.5"
                    >
                        {subtitle}
                    </span>
                    <h1 className="text-base font-black font-amiri text-zinc-900 dark:text-white leading-tight drop-shadow-sm">
                        {title}
                    </h1>
                </div>
            </div>
            
            <div className="flex items-center gap-2 relative z-10 shrink-0">
                {rightContent ? (
                    rightContent
                ) : onBack ? (
                    <BackButton onClick={onBack} relative={true} />
                ) : (
                    <div className="w-8 h-8 rounded-xl bg-black/[0.04] dark:bg-white/5 border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-zinc-500 dark:text-zinc-400 shadow-sm">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                    </div>
                )}
            </div>
        </motion.div>
    );
}
