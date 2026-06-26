import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface ToastProps {
    message: string;
    show: boolean;
    onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, show }) => {
    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 0, y: 50, scale: 0.8, x: '-50%' }}
                    animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
                    exit={{ opacity: 0, y: 50, scale: 0.8, x: '-50%' }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    className="fixed bottom-24 left-1/2 z-[150] pointer-events-none"
                >
                    <div className="relative group">
                        {/* Glow Effect */}
                        <div className="absolute -inset-1 bg-gradient-to-r from-[var(--theme-accent)] to-emerald-500 rounded-full blur-md opacity-40 group-hover:opacity-60 transition duration-500"></div>
                        
                        {/* Glassmorphic Container */}
                        <div className="relative flex items-center gap-3 px-6 py-3.5 bg-[var(--card-bg)]  border-none rounded-full shadow-[0_15px_35px_-5px_rgba(0,0,0,0.6),inset_0_1px_3px_rgba(255,255,255,0.03)]">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--theme-accent)] to-emerald-500 flex items-center justify-center shadow-inner">
                                <Sparkles className="w-4 h-4 text-black" />
                            </div>
                            <span className="text-sm font-bold text-white tracking-wide font-amiri">
                                {message}
                            </span>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default Toast;
