import React, { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useBodyScrollLock } from '../../../hooks/useBodyScrollLock';
import { Portal } from '../Portal';

interface M3BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: string;
}

export const M3BottomSheet: React.FC<M3BottomSheetProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
  maxWidth = 'sm:max-w-lg'
}) => {
  useBodyScrollLock(isOpen);

  return (
    <Portal>
      <AnimatePresence>
        {isOpen && (
        <div className="fixed inset-0 z-[400] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-md">
          {/* Backdrop dismiss */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0"
          />

          {/* M3 Sheet Surface */}
          <motion.div
            initial={{ y: 80, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 80, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
            className={`relative z-10 w-full ${maxWidth} max-h-[88vh] flex flex-col rounded-t-[32px] sm:rounded-[30px] bg-white/95 dark:bg-[#191b22]/95 backdrop-blur-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-[0_24px_64px_-12px_rgba(0,0,0,0.25),0_8px_24px_-6px_rgba(0,0,0,0.1)] dark:shadow-[0_32px_80px_-16px_rgba(0,0,0,0.85)] overflow-hidden text-start`}
          >
            {/* Top Subtle Gradient Light Glow */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-teal-400 opacity-90 pointer-events-none" />

            {/* M3 Drag Handle */}
            <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-white/20 mx-auto mt-3 mb-1 sm:hidden shrink-0" />

            {/* Header */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100 dark:border-white/[0.06] shrink-0">
              <div className="flex items-center gap-3">
                {icon && (
                  <div className="w-10 h-10 rounded-[16px] bg-blue-500/10 dark:bg-blue-400/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 shadow-2xs">
                    {icon}
                  </div>
                )}
                <div className="text-start">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {title}
                  </h3>
                  {subtitle && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-8.5 h-8.5 rounded-full flex items-center justify-center bg-slate-100/90 hover:bg-slate-200 dark:bg-white/[0.07] dark:hover:bg-white/[0.14] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer active:scale-90 shadow-2xs"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-3 touch-pan-y" style={{ WebkitOverflowScrolling: 'touch' }}>
              {children}
            </div>

            {/* Footer */}
            {footer ? (
              <div className="p-4 border-t border-slate-100 dark:border-white/[0.06] bg-slate-50/60 dark:bg-black/25 shrink-0">
                {footer}
              </div>
            ) : (
              <div className="p-4 border-t border-slate-100 dark:border-white/[0.06] bg-slate-50/60 dark:bg-black/25 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all cursor-pointer active:scale-98 shadow-sm"
                >
                  تم
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    </Portal>
  );
};

export default M3BottomSheet;
