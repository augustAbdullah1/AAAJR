
import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';

interface BackButtonProps {
    onClick: () => void;
    className?: string;
    relative?: boolean;
}

export default function BackButton({ onClick, className = "", relative = false }: BackButtonProps) {
    const positionClass = relative ? "relative" : "fixed top-4 right-4 z-[200]";
    return (
        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClick}
            className={`${positionClass} w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 bg-white/60 dark:bg-black/60 backdrop-blur-xl border border-black/5 dark:border-white/10 shadow-sm text-[var(--card-text)] hover:bg-white dark:hover:bg-zinc-800 hover:shadow-md ${className}`}
        >
            <ChevronRight strokeWidth={2.5} className="w-5 h-5 mr-0.5" />
        </motion.button>
    );
}

