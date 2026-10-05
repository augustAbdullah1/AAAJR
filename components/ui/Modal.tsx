
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { Portal } from './Portal';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
    useBodyScrollLock(isOpen);
    if (!isOpen) return null;

    return (
        <Portal>
            <AnimatePresence>
                <div 
                    className="fixed inset-0 bg-black/65 dark:bg-black/80 backdrop-blur-md z-[200] flex justify-center items-end sm:items-center p-0 sm:p-4 transition-all duration-300"
                    onClick={onClose}
                    dir="rtl"
                >
                    <motion.div 
                        initial={{ scale: 0.95, y: 24, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        exit={{ scale: 0.95, y: 24, opacity: 0 }}
                        transition={{ type: "spring", damping: 28, stiffness: 350 }}
                        className="bg-white/95 dark:bg-[#191b22]/95 backdrop-blur-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 sm:p-6 rounded-t-[32px] sm:rounded-[30px] w-full max-w-md shadow-[0_24px_64px_-12px_rgba(0,0,0,0.25),0_8px_24px_-6px_rgba(0,0,0,0.1)] dark:shadow-[0_32px_80px_-16px_rgba(0,0,0,0.85)] relative overflow-hidden text-start"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Material 3 Top indicator for mobile sheet view */}
                        <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-white/20 mx-auto mb-3 sm:hidden shrink-0" />

                        {/* Top Subtle Gradient Light Glow */}
                        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-teal-400 opacity-90 pointer-events-none" />

                        {/* Modal Title and M3 Close Button */}
                        <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
                            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-slate-100 font-amiri tracking-wide flex items-center gap-2">
                                <span>{title}</span>
                            </h2>
                            <button 
                                type="button"
                                onClick={onClose} 
                                className="w-8.5 h-8.5 rounded-full bg-slate-100/90 hover:bg-slate-200 dark:bg-white/[0.07] dark:hover:bg-white/[0.14] flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer active:scale-90 shadow-2xs"
                                aria-label="إغلاق"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        
                        <div className="max-h-[72vh] overflow-y-auto overscroll-contain touch-pan-y custom-scroll pe-0.5 text-slate-800 dark:text-slate-200 text-sm leading-relaxed">
                            {children}
                        </div>
                    </motion.div>
                </div>
            </AnimatePresence>
        </Portal>
    );
};

export default Modal;

