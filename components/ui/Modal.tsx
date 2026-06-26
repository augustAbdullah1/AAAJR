
import React from 'react';
import { motion } from 'framer-motion';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-md z-[200] flex justify-center items-center p-4 transition-all duration-300"
            onClick={onClose}
        >
            <motion.div 
                initial={{ scale: 0.9, y: 20, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.9, y: 20, opacity: 0 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="bg-white/15 dark:bg-black/30 border border-white/20 dark:border-white/[0.08] p-6 rounded-[2.5rem] w-full max-w-sm shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5),_inset_0_4px_12px_rgba(255,255,255,0.15)] relative overflow-hidden ring-1 ring-white/10 text-right backdrop-blur-[35px]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Fluid Liquid Background Blobs */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[2.5rem] -z-10">
                    {/* Glowing Accent Spotlights */}
                    <div className="absolute inset-0 bg-[var(--theme-accent)]/5 blur-[50px] rounded-full animate-pulse" />
                    
                    {/* Fluid Blob 1 */}
                    <motion.div
                        animate={{
                            x: [-20, 20, -10, -20],
                            y: [-10, 15, -20, -10],
                            scale: [1, 1.2, 0.9, 1],
                            borderRadius: [
                                "40% 60% 70% 30% / 40% 40% 60% 60%",
                                "70% 30% 50% 50% / 60% 30% 70% 40%",
                                "40% 60% 70% 30% / 40% 40% 60% 60%"
                            ]
                        }}
                        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -right-12 -top-12 w-36 h-36 bg-gradient-to-br from-emerald-500/25 via-teal-500/15 to-cyan-500/10 blur-[15px]"
                    />
                    {/* Fluid Blob 2 */}
                    <motion.div
                        animate={{
                            x: [15, -15, 10, 15],
                            y: [15, -10, 15, 15],
                            scale: [0.9, 1.15, 0.95, 0.9],
                            borderRadius: [
                                "50% 50% 30% 70% / 50% 60% 40% 50%",
                                "30% 70% 70% 30% / 50% 30% 70% 50%",
                                "50% 50% 30% 70% / 50% 60% 40% 50%"
                            ]
                        }}
                        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -left-12 -bottom-12 w-36 h-36 bg-gradient-to-br from-indigo-500/20 via-purple-500/15 to-pink-500/10 blur-[15px]"
                    />
                </div>

                {/* Highly-realistic Liquid Glass frosted specular reflections */}
                <div className="absolute top-1 left-6 right-6 h-[20%] bg-gradient-to-b from-white/15 to-transparent rounded-full opacity-60 pointer-events-none blur-[1px] -z-10" />
                <div className="absolute inset-2 border-t border-l border-white/10 rounded-[2.3rem] opacity-40 pointer-events-none blur-[1px] -z-10" />

                {/* Modal Title and Close Button */}
                <div className="flex justify-between items-center mb-6 border-b border-white/10 dark:border-white/[0.05] pb-4 relative z-10">
                    <h2 className="text-lg font-black text-gray-900 dark:text-white font-amiri tracking-wide">{title}</h2>
                    <button 
                        type="button"
                        onClick={onClose} 
                        className="w-8 h-8 rounded-full bg-white/10 dark:bg-black/20 border border-white/20 dark:border-white/[0.05] flex items-center justify-center text-gray-900 dark:text-white/80 hover:text-white transition-colors cursor-pointer"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                <div className="max-h-[60vh] overflow-y-auto custom-scroll relative z-10 text-gray-900 dark:text-white/90">
                    {children}
                </div>
            </motion.div>
        </div>
    );
};

export default Modal;
