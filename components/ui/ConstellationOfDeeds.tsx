import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

interface ConstellationOfDeedsProps {
    totalCount: number;
}

const ConstellationOfDeeds: React.FC<ConstellationOfDeedsProps> = ({ totalCount }) => {
    // Generate stars based on totalCount
    const stars = useMemo(() => {
        const numStars = Math.min(50, Math.floor(totalCount / 100) + 5); // 1 star per 100 dhikr, max 50, min 5
        const newStars = [];
        for (let i = 0; i < numStars; i++) {
            newStars.push({
                id: i,
                x: Math.random() * 100,
                y: Math.random() * 100,
                size: Math.random() * 2 + 1,
                delay: Math.random() * 2,
            });
        }
        return newStars;
    }, [totalCount]);

    // Generate lines connecting nearby stars
    const lines = useMemo(() => {
        const newLines = [];
        for (let i = 0; i < stars.length; i++) {
            for (let j = i + 1; j < stars.length; j++) {
                const dx = stars[i].x - stars[j].x;
                const dy = stars[i].y - stars[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < 20) { // Connect if close enough
                    newLines.push({
                        id: `${i}-${j}`,
                        x1: stars[i].x,
                        y1: stars[i].y,
                        x2: stars[j].x,
                        y2: stars[j].y,
                    });
                }
            }
        }
        return newLines;
    }, [stars]);

    return (
        <div className="relative w-full aspect-square bg-gray-50 dark:bg-zinc-900 rounded-3xl border border-[var(--card-border)] overflow-hidden  shadow-2xl">
            {/* Deep Space Background */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-[#020617] to-[#020617]" />
            
            {/* SVG Canvas for Lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {lines.map((line, index) => (
                    <motion.line
                        key={line.id}
                        x1={`${line.x1}%`}
                        y1={`${line.y1}%`}
                        x2={`${line.x2}%`}
                        y2={`${line.y2}%`}
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="1"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 2, delay: index * 0.05 }}
                    />
                ))}
            </svg>

            {/* Stars */}
            {stars.map((star, index) => (
                <motion.div
                    key={star.id}
                    className="absolute rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]"
                    style={{
                        left: `${star.x}%`,
                        top: `${star.y}%`,
                        width: `${star.size}px`,
                        height: `${star.size}px`,
                    }}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{
                        scale: { duration: 2 + Math.random() * 2, repeat: Infinity, delay: star.delay },
                        opacity: { duration: 2 + Math.random() * 2, repeat: Infinity, delay: star.delay },
                        default: { duration: 1, delay: index * 0.05 }
                    }}
                />
            ))}

            {/* Overlay Text */}
            <div className="absolute bottom-6 left-0 right-0 text-center pointer-events-none">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--card-bg)]  border border-[var(--card-border)]">
                    <Star className="w-4 h-4 text-amber-400" />
                    <span className="text-sm font-bold text-white tracking-widest">كوكبة الحسنات</span>
                </div>
            </div>
        </div>
    );
};

export default ConstellationOfDeeds;
