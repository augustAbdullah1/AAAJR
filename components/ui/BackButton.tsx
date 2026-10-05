
import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, ChevronLeft } from 'lucide-react';

interface BackButtonProps {
    onClick: () => void;
    className?: string;
    relative?: boolean;
    title?: string;
}

export default function BackButton({ onClick, className = "", relative = false, title = "الرجوع" }: BackButtonProps) {
    const isRtl = typeof document !== 'undefined' ? document.documentElement.dir !== 'ltr' : true;
    const positionClass = relative ? "relative shrink-0" : "fixed top-3.5 right-3.5 sm:top-5 sm:right-5 z-[250]";
    
    return (
        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            onClick={(e) => {
                e.stopPropagation();
                if ('vibrate' in navigator) navigator.vibrate(8);
                onClick();
            }}
            type="button"
            title={title}
            className={`${positionClass} w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center cursor-pointer transition-all duration-200 bg-white/80 dark:bg-black/65 backdrop-blur-2xl border border-slate-900/10 dark:border-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.4)] text-slate-800 dark:text-amber-300 hover:text-blue-600 dark:hover:text-white hover:border-blue-500/30 dark:hover:border-amber-400/50 active:scale-95 ${className}`}
        >
            {isRtl ? (
                <ChevronRight strokeWidth={2.5} className="w-5 h-5" />
            ) : (
                <ChevronLeft strokeWidth={2.5} className="w-5 h-5" />
            )}
        </motion.button>
    );
}


