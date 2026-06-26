
import React from 'react';

interface DuaCardImageProps {
    text: string;
    category: string;
    id: string;
}

const DuaCardImage: React.FC<DuaCardImageProps> = ({ text, category, id }) => {
    return (
        <div 
            id={id}
            className="w-[1080px] h-[1080px] bg-black flex flex-col items-center justify-center p-24 relative overflow-hidden rtl text-right"
            style={{ direction: 'rtl' }}
        >
            {/* Background Gradients */}
            <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-emerald-500/10 rounded-full blur-[200px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-gold-500/10 rounded-full blur-[200px]" />
            <div className="absolute inset-0 bg-[#020202]" />
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05] mix-blend-overlay" />

            {/* Decorative Frame */}
            <div className="absolute inset-16 border border-[var(--card-border)] rounded-3xl shadow-[inset_0_0_150px_rgba(255,255,255,0.01)]" />
            <div className="absolute top-16 left-1/2 -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent rounded-full" />
            
            {/* Content Container */}
            <div className="relative z-10 w-full flex flex-col items-center h-full justify-between">
                {/* Header */}
                <div className="flex flex-col items-center pt-12">
                    <div className="w-24 h-24 rounded-3xl bg-neutral-900 border border-[var(--card-border)] flex items-center justify-center mb-8 shadow-2xl">
                        <span className="font-black text-5xl text-white font-amiri">آ</span>
                    </div>
                    <div className="px-10 py-3 rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] ">
                        <span className="text-[var(--card-text-muted)] font-black text-xl uppercase tracking-[0.6em]">
                            {category}
                        </span>
                    </div>
                </div>
                
                {/* Main Text */}
                <div className="flex-1 flex items-center justify-center px-16">
                    <p className="text-[80px] font-black text-white font-amiri leading-[2.1] text-center drop-shadow-[0_25px_50px_rgba(0,0,0,0.8)]">
                        {text}
                    </p>
                </div>
                
                {/* Footer Branding */}
                <div className="pb-16 flex flex-col items-center gap-8">
                    <div className="flex items-center gap-5">
                        <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-[var(--card-border)] flex items-center justify-center shadow-2xl">
                             <div className="w-3 h-3 bg-[var(--card-bg)] rounded-full animate-pulse" />
                        </div>
                        <div className="flex flex-col items-center">
                            <span className="text-[var(--card-text-muted)] font-black text-3xl tracking-[0.3em] uppercase mb-1">AJAR APP</span>
                            <span className="text-[var(--card-text-muted)] font-black text-xs uppercase tracking-[0.8em]">صدقة جارية</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DuaCardImage;
