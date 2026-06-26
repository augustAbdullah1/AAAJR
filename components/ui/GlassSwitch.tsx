import React from 'react';
import { motion } from 'framer-motion';

interface GlassSwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
}

const GlassSwitch: React.FC<GlassSwitchProps> = ({ checked, onChange }) => {
    // Elegant tactile haptic effect if supported
    const handleToggle = () => {
        if (navigator.vibrate) {
            navigator.vibrate(8);
        }
        onChange(!checked);
    };

    return (
        <button
            type="button"
            onClick={handleToggle}
            className="relative w-14 h-8 rounded-full cursor-pointer overflow-hidden transition-all duration-500 select-none outline-none focus:outline-none shrink-0"
            style={{
                background: checked 
                    ? 'rgba(var(--theme-accent-rgb), 0.12)' 
                    : 'rgba(255, 255, 255, 0.05)',
                border: checked
                    ? '1.5px solid var(--theme-accent)'
                    : '1.5px solid rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                boxShadow: checked 
                    ? '0 0 15px rgba(var(--theme-accent-rgb), 0.25), inset 0 2px 4px rgba(0, 0, 0, 0.2)'
                    : 'inset 0 2px 4px rgba(0, 0, 0, 0.2)'
            }}
        >
            {/* Track inner glow when checked */}
            <div className={`absolute inset-0 transition-opacity duration-500 ${checked ? 'opacity-100' : 'opacity-0'}`}
                style={{
                    background: 'radial-gradient(circle at center, var(--theme-accent) 0%, transparent 80%)',
                    opacity: 0.1
                }}
            />

            {/* Glowing dot in track for checking */}
            <div className={`absolute left-3 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-[var(--card-bg)] transition-opacity duration-300 ${checked ? 'opacity-0' : 'opacity-100'}`} />
            <div className={`absolute right-3 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full transition-opacity duration-300 ${checked ? 'opacity-100' : 'opacity-0'}`}
                style={{ backgroundColor: 'var(--theme-accent)' }}
            />

            {/* Thumb - using absolute left-1 ensures deterministic motion regardless of LTR/RTL document rules */}
            <motion.div
                animate={{
                    x: checked ? 24 : 0,
                    scale: checked ? 1.05 : 1
                }}
                transition={{
                    type: "spring",
                    stiffness: 450,
                    damping: 28
                }}
                className="absolute left-1 top-1 w-6 h-6 rounded-full flex items-center justify-center overflow-hidden z-10"
                style={{
                    background: checked 
                        ? 'linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.95) 100%)'
                        : 'linear-gradient(135deg, rgba(255, 255, 255, 0.18) 0%, rgba(255, 255, 255, 0.08) 100%)',
                    boxShadow: checked
                        ? '0 3px 6px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.6)'
                        : '0 2px 4px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(4px)'
                }}
            >
                {/* Micro reflection specular point inside thumb */}
                <div className="absolute top-0.5 left-0.5 w-4 h-2 bg-gradient-to-b from-white/35 to-transparent rounded-full" />
            </motion.div>

            {/* Top edge linear light bevel shine overlay */}
            <div className="absolute top-0 left-0 right-0 h-px bg-[var(--card-bg)] pointer-events-none" />
        </button>
    );
};

export default GlassSwitch;
