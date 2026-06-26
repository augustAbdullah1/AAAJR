import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface UnifiedHeaderProps {
    title: string;
    subtitle: string;
    icon: ReactNode;
    color?: string;
    rightContent?: ReactNode;
}

export function UnifiedHeader({ title, subtitle, icon, color = 'var(--theme-accent)', rightContent }: UnifiedHeaderProps) {
    return (
        <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-[calc(100%-2rem)] max-w-md mx-auto bg-white/60 dark:bg-zinc-900/60 backdrop-blur-3xl border border-[var(--card-border)] rounded-2xl p-3 flex items-center justify-between shadow-sm transition-all relative overflow-hidden mb-6 mt-4"
        >
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-[40px] opacity-10 pointer-events-none" style={{ backgroundColor: color }} />
            
            <div className="flex items-center gap-3 relative z-10">
                <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                    style={{ backgroundColor: `${color}1A`, borderColor: `${color}33`, color: color }}
                >
                    {icon}
                </div>
                <div className="flex flex-col items-start justify-center text-right">
                    <span 
                        className="text-[9px] font-black mb-0.5 tracking-widest uppercase dark:text-zinc-400 text-gray-500"
                    >
                        {subtitle}
                    </span>
                    <h1 className="text-base font-black font-amiri text-[var(--card-text)] leading-none">
                        {title}
                    </h1>
                </div>
            </div>
            
            <div className="flex items-center gap-2 relative z-10 shrink-0">
                {rightContent || (
                    <div className="w-9 h-9 rounded-[10px] bg-gray-50/80 dark:bg-zinc-800/50 flex items-center justify-center border border-[var(--card-border)] text-gray-400">
                        <Sparkles className="w-3.5 h-3.5" />
                    </div>
                )}
            </div>
        </motion.div>
    );
}
