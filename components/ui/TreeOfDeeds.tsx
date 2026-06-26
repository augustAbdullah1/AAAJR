import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

interface TreeOfDeedsProps {
    totalCount: number;
}

const TreeOfDeeds: React.FC<TreeOfDeedsProps> = ({ totalCount }) => {
    // Determine tree stage based on totalCount
    const stage = useMemo(() => {
        if (totalCount < 100) return 0; // Seed
        if (totalCount < 500) return 1; // Sprout
        if (totalCount < 2000) return 2; // Small Tree
        if (totalCount < 5000) return 3; // Medium Tree
        return 4; // Large Tree
    }, [totalCount]);

    const getTreeSVG = () => {
        switch (stage) {
            case 0: // Seed
                return (
                    <motion.svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]">
                        <motion.path 
                            d="M50 80 C40 80, 40 60, 50 60 C60 60, 60 80, 50 80 Z" 
                            fill="url(#seedGrad)"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", bounce: 0.5 }}
                        />
                        <defs>
                            <linearGradient id="seedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#8B5A2B" />
                                <stop offset="100%" stopColor="#5C3A21" />
                            </linearGradient>
                        </defs>
                    </motion.svg>
                );
            case 1: // Sprout
                return (
                    <motion.svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_20px_rgba(52,211,153,0.6)]">
                        <motion.path 
                            d="M50 80 Q50 60 45 45 Q55 50 50 80 Z" 
                            fill="#4ade80"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1 }}
                        />
                        <motion.path 
                            d="M45 45 Q30 40 40 30 Q50 40 45 45 Z" 
                            fill="#22c55e"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.5 }}
                        />
                        <motion.path 
                            d="M45 45 Q60 35 55 25 Q45 35 45 45 Z" 
                            fill="#16a34a"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.7 }}
                        />
                    </motion.svg>
                );
            case 2: // Small Tree
                return (
                    <motion.svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_25px_rgba(52,211,153,0.7)]">
                        {/* Trunk */}
                        <motion.path d="M45 90 L55 90 L52 50 L48 50 Z" fill="#78350f" />
                        {/* Leaves */}
                        <motion.circle cx="50" cy="40" r="20" fill="#22c55e" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.5 }} />
                        <motion.circle cx="35" cy="50" r="15" fill="#16a34a" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.5, delay: 0.2 }} />
                        <motion.circle cx="65" cy="50" r="15" fill="#15803d" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.5, delay: 0.4 }} />
                    </motion.svg>
                );
            case 3: // Medium Tree
                return (
                    <motion.svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_30px_rgba(52,211,153,0.8)]">
                        {/* Trunk */}
                        <path d="M40 90 L60 90 L55 40 L45 40 Z" fill="#78350f" />
                        <path d="M45 60 L30 45 L35 40 L48 55 Z" fill="#78350f" />
                        <path d="M55 65 L70 50 L65 45 L52 60 Z" fill="#78350f" />
                        {/* Leaves */}
                        <motion.circle cx="50" cy="30" r="25" fill="#22c55e" initial={{ scale: 0 }} animate={{ scale: 1 }} />
                        <motion.circle cx="25" cy="40" r="20" fill="#16a34a" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2 }} />
                        <motion.circle cx="75" cy="40" r="20" fill="#15803d" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.4 }} />
                        <motion.circle cx="35" cy="20" r="15" fill="#4ade80" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6 }} />
                        <motion.circle cx="65" cy="20" r="15" fill="#22c55e" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.8 }} />
                    </motion.svg>
                );
            case 4: // Large Tree
                return (
                    <motion.svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_40px_rgba(52,211,153,1)]">
                        {/* Trunk */}
                        <path d="M35 90 L65 90 L55 30 L45 30 Z" fill="#451a03" />
                        <path d="M45 70 L20 50 L25 45 L48 65 Z" fill="#451a03" />
                        <path d="M55 75 L80 55 L75 50 L52 70 Z" fill="#451a03" />
                        <path d="M48 50 L30 30 L35 25 L50 45 Z" fill="#451a03" />
                        <path d="M52 55 L70 35 L65 30 L50 50 Z" fill="#451a03" />
                        
                        {/* Leaves - Animated */}
                        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
                            <circle cx="50" cy="25" r="30" fill="#16a34a" />
                            <circle cx="20" cy="40" r="25" fill="#15803d" />
                            <circle cx="80" cy="40" r="25" fill="#166534" />
                            <circle cx="30" cy="20" r="20" fill="#22c55e" />
                            <circle cx="70" cy="20" r="20" fill="#16a34a" />
                            <circle cx="15" cy="25" r="15" fill="#4ade80" />
                            <circle cx="85" cy="25" r="15" fill="#22c55e" />
                            <circle cx="50" cy="5" r="15" fill="#4ade80" />
                        </motion.g>

                        {/* Glowing Fruits/Flowers */}
                        <motion.g
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        >
                            <circle cx="40" cy="20" r="3" fill="#fbbf24" className="drop-shadow-[0_0_5px_#fbbf24]" />
                            <circle cx="60" cy="30" r="3" fill="#fbbf24" className="drop-shadow-[0_0_5px_#fbbf24]" />
                            <circle cx="30" cy="40" r="3" fill="#fbbf24" className="drop-shadow-[0_0_5px_#fbbf24]" />
                            <circle cx="70" cy="20" r="3" fill="#fbbf24" className="drop-shadow-[0_0_5px_#fbbf24]" />
                            <circle cx="50" cy="40" r="3" fill="#fbbf24" className="drop-shadow-[0_0_5px_#fbbf24]" />
                        </motion.g>
                    </motion.svg>
                );
            default:
                return null;
        }
    };

    const stageNames = ['بذرة النية', 'نبتة الذكر', 'شجرة الإيمان', 'شجرة اليقين', 'شجرة الإحسان'];

    return (
        <div className="relative w-full aspect-square max-w-[200px] mx-auto flex flex-col items-center justify-center">
            {/* Ambient Glow */}
            <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full pointer-events-none" />
            
            <div className="relative z-10 w-full h-full p-4">
                {getTreeSVG()}
            </div>
            
            <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute -bottom-6 bg-gray-50 dark:bg-zinc-900  border border-[var(--card-border)] px-4 py-1.5 rounded-full shadow-xl"
            >
                <span className="text-sm font-bold text-emerald-400">{stageNames[stage]}</span>
            </motion.div>
        </div>
    );
};

export default TreeOfDeeds;
