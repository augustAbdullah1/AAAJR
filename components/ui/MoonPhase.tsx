import React from 'react';
import { motion } from 'framer-motion';

interface MoonPhaseProps {
    day: number; // Hijri day (1-30)
}

const MoonPhase: React.FC<MoonPhaseProps> = ({ day }) => {
    // Calculate phase (0 to 1, where 0 is new moon, 0.5 is full moon, 1 is new moon)
    const phase = (day - 1) / 29;
    
    // Determine shadow offset based on phase
    // New moon: full shadow
    // First quarter: shadow on left
    // Full moon: no shadow
    // Last quarter: shadow on right
    
    let shadowX = 0;
    if (phase < 0.5) {
        shadowX = 50 - (phase * 100); // 50 to 0
    } else {
        shadowX = -((phase - 0.5) * 100); // 0 to -50
    }

    return (
        <div className="relative w-24 h-24 rounded-full bg-slate-800 overflow-hidden shadow-[0_0_30px_rgba(255,255,255,0.1)] border border-[var(--card-border)]">
            {/* The Moon (Light part) */}
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-200 to-white" />
            
            {/* Moon Craters (Subtle) */}
            <div className="absolute inset-0 opacity-20 mix-blend-multiply">
                <div className="absolute top-4 left-6 w-4 h-4 rounded-full bg-slate-400 blur-[1px]" />
                <div className="absolute top-10 right-8 w-6 h-5 rounded-full bg-slate-400 blur-[2px]" />
                <div className="absolute bottom-6 left-10 w-8 h-6 rounded-full bg-slate-400 blur-[2px]" />
            </div>

            {/* The Shadow (Dark part) */}
            <motion.div 
                initial={{ x: 50 }}
                animate={{ x: shadowX }}
                transition={{ duration: 2, ease: "easeOut" }}
                className="absolute inset-0 bg-slate-900/90 rounded-full blur-[4px] scale-110"
                style={{
                    transformOrigin: phase < 0.5 ? 'right center' : 'left center'
                }}
            />
        </div>
    );
};

export default MoonPhase;
