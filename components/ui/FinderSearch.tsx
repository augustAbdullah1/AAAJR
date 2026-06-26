import React from 'react';
import { Search, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FinderSearchProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    onSubmit?: (e: React.FormEvent) => void;
    hasButton?: boolean;
}

export const FinderSearch: React.FC<FinderSearchProps> = ({ 
    value, 
    onChange, 
    placeholder = "البحث...", 
    onSubmit, 
    hasButton = false 
}) => {
    const handleClear = () => {
        onChange('');
    };

    const content = (
        <div className="relative group w-full max-w-2xl mx-auto my-3 font-sans pb-1" dir="rtl">
            {/* Animated Glow Backdrop */}
            <div className="absolute -inset-1 bg-gradient-to-r from-[var(--theme-accent)]/30 via-white/30 to-[var(--theme-accent)]/30 rounded-[2rem] blur-xl opacity-0 group-hover:opacity-40 group-focus-within:opacity-80 transition duration-700 pointer-events-none" />
            
            {/* Main Search Container */}
            <div className="relative flex items-center h-16 bg-[var(--card-bg)]/90 backdrop-blur-2xl border border-[var(--card-border)]/80 rounded-[2rem] px-2.5 focus-within:border-[var(--theme-accent)]/50 focus-within:ring-4 focus-within:ring-[var(--theme-accent)]/10 transition-all shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.2)] group-hover:shadow-[0_8px_40px_rgb(0,0,0,0.08)] dark:group-hover:shadow-[0_8px_40px_rgba(212,175,55,0.06)]">
                
                {/* Search Icon / Badge */}
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gray-50/80 dark:bg-zinc-900/80 ml-2 group-focus-within:bg-[var(--theme-accent)]/10 transition-colors duration-500 shrink-0">
                    <Search className="w-5 h-5 text-[var(--card-text-muted)] group-focus-within:text-[var(--theme-accent)] group-focus-within:scale-110 transition-all duration-300" />
                </div>

                {/* Input Field */}
                <input 
                    type="text" 
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className="flex-1 bg-transparent border-none focus:outline-none px-2 text-base font-bold text-[var(--card-text)] placeholder:text-gray-400 dark:placeholder-zinc-500 text-right font-sans h-full w-full"
                />
                
                {/* Action Area */}
                <div className="flex items-center gap-2 mr-2 shrink-0">
                    <AnimatePresence>
                        {value && (
                            <motion.button 
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                type="button" 
                                onClick={handleClear} 
                                className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--card-border)] text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </motion.button>
                        )}
                    </AnimatePresence>

                    {hasButton && (
                        <button 
                            type="submit"
                            className="h-11 px-6 rounded-full bg-[var(--theme-accent)] hover:opacity-90 text-white font-black text-sm flex items-center justify-center transition-all shadow-md shadow-[var(--theme-accent)]/20 active:scale-95 whitespace-nowrap gap-2"
                        >
                            <span>بحث</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );

    if (onSubmit) {
        return <form onSubmit={onSubmit} className="w-full" onClick={(e) => e.stopPropagation()}>{content}</form>;
    }

    return content;
};
