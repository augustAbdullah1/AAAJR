import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface Node {
    x: number;
    y: number;
    active: boolean;
    size: number;
    label: string;
}

const SpiritualConstellation: React.FC<{ progress: number, theme: 'light' | 'dark' }> = ({ progress, theme }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const width = canvas.width;
        const height = canvas.height;
        const isDark = theme === 'dark';

        // Define nodes for the constellation
        const nodes: Node[] = [
            { x: width * 0.2, y: height * 0.8, active: progress >= 10, size: 6, label: 'البداية' },
            { x: width * 0.4, y: height * 0.6, active: progress >= 30, size: 8, label: 'الذاكر' },
            { x: width * 0.3, y: height * 0.3, active: progress >= 50, size: 10, label: 'المداوم' },
            { x: width * 0.6, y: height * 0.4, active: progress >= 70, size: 12, label: 'القارئ' },
            { x: width * 0.8, y: height * 0.2, active: progress >= 90, size: 16, label: 'الختمة' },
        ];

        let animationFrameId: number;
        let time = 0;

        const draw = () => {
            time += 0.02;
            ctx.clearRect(0, 0, width, height);

            // Draw connections
            ctx.beginPath();
            ctx.moveTo(nodes[0].x, nodes[0].y);
            for (let i = 1; i < nodes.length; i++) {
                ctx.lineTo(nodes[i].x, nodes[i].y);
            }
            ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Draw active connections with glow
            ctx.beginPath();
            ctx.moveTo(nodes[0].x, nodes[0].y);
            let lastActiveIndex = 0;
            for (let i = 1; i < nodes.length; i++) {
                if (nodes[i].active) {
                    ctx.lineTo(nodes[i].x, nodes[i].y);
                    lastActiveIndex = i;
                }
            }
            if (lastActiveIndex > 0) {
                ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.6)' : 'rgba(14, 165, 233, 0.8)'; // Sky blue glow
                ctx.lineWidth = 3;
                ctx.shadowColor = isDark ? 'rgba(56, 189, 248, 0.8)' : 'rgba(14, 165, 233, 0.5)';
                ctx.shadowBlur = 15;
                ctx.stroke();
                ctx.shadowBlur = 0; // Reset
            }

            // Draw nodes
            nodes.forEach((node, i) => {
                const isPulsing = node.active && (i === lastActiveIndex || i === nodes.length - 1);
                const pulseOffset = isPulsing ? Math.sin(time * 3) * 3 : 0;
                const currentSize = node.size + pulseOffset;

                // Outer glow
                if (node.active) {
                    ctx.beginPath();
                    ctx.arc(node.x, node.y, currentSize * 2.5, 0, Math.PI * 2);
                    const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, currentSize * 2.5);
                    const glowColor = isDark ? '56, 189, 248' : '14, 165, 233';
                    gradient.addColorStop(0, `rgba(${glowColor}, 0.4)`);
                    gradient.addColorStop(1, `rgba(${glowColor}, 0)`);
                    ctx.fillStyle = gradient;
                    ctx.fill();
                }

                // Core node
                ctx.beginPath();
                ctx.arc(node.x, node.y, currentSize, 0, Math.PI * 2);
                const activeColor = isDark ? '#fff' : '#0ea5e9';
                const inactiveColor = isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)';
                ctx.fillStyle = node.active ? activeColor : inactiveColor;
                ctx.fill();
                
                if (node.active) {
                    ctx.shadowColor = activeColor;
                    ctx.shadowBlur = 10;
                    ctx.fill();
                    ctx.shadowBlur = 0;
                }

                // Label
                ctx.font = '12px "Amiri", serif';
                const textActive = isDark ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 0, 0, 0.8)';
                const textInactive = isDark ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.3)';
                ctx.fillStyle = node.active ? textActive : textInactive;
                ctx.textAlign = 'center';
                ctx.fillText(node.label, node.x, node.y + currentSize + 15);
            });

            // Draw floating particles
            for(let i=0; i<20; i++) {
                const px = (Math.sin(time + i) * 0.5 + 0.5) * width;
                const py = (Math.cos(time * 0.8 + i) * 0.5 + 0.5) * height;
                ctx.beginPath();
                ctx.arc(px, py, 1, 0, Math.PI * 2);
                const particleColor = isDark ? '255, 255, 255' : '14, 165, 233';
                ctx.fillStyle = `rgba(${particleColor}, ${Math.sin(time * 2 + i) * 0.3 + 0.1})`;
                ctx.fill();
            }

            animationFrameId = requestAnimationFrame(draw);
        };

        draw();

        return () => {
            cancelAnimationFrame(animationFrameId);
        };
    }, [progress, theme]);

    return (
        <div className="relative w-full h-[250px] rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] overflow-hidden shadow-2xl mb-8 group">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 mix-blend-overlay" />
            <div className="absolute top-4 right-6 z-10">
                <h3 className="text-sm font-bold text-[var(--card-text-muted)] tracking-widest uppercase font-mono">خريطة الإنجازات</h3>
                <p className="text-[10px] text-sky-400 mt-1">رحلتك الروحية في نجوم</p>
            </div>
            <canvas 
                ref={canvasRef} 
                width={400} 
                height={250} 
                className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--theme-primary)] via-transparent to-transparent opacity-50 pointer-events-none" />
        </div>
    );
};

export default SpiritualConstellation;
