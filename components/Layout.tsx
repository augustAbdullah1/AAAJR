import React from 'react';
import { Sparkles, Shield } from 'lucide-react';

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    return (
        <div className="w-full h-full max-w-md mx-auto flex flex-col relative overflow-hidden bg-[#0e0f12] text-zinc-100 font-sans pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
            {/* Ambient Gemini-style soft glow mesh */}
            <div className="absolute top-0 right-1/4 w-64 h-64 bg-indigo-600/10 blur-[100px] rounded-full pointer-events-none" />
            <div className="absolute top-1/3 left-0 w-72 h-72 bg-emerald-600/10 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-20 right-0 w-64 h-64 bg-amber-500/10 blur-[90px] rounded-full pointer-events-none" />

            {/* Top Gemini-Style Minimalist Bar */}
            <header className="h-13 px-4 flex justify-between items-center z-20 shrink-0 border-b border-white/[0.06] bg-[#0e0f12]/80 backdrop-blur-xl">
                <div className="flex items-center gap-2.5">
                    <div className="relative">
                        <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-400 to-indigo-500 p-0.5 shadow-[0_0_12px_rgba(16,185,129,0.3)]">
                            <div className="w-full h-full bg-[#0e0f12] rounded-[10px] flex items-center justify-center">
                                <span className="text-xs font-black font-amiri text-emerald-400">آ</span>
                            </div>
                        </div>
                        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    </div>
                    <div className="flex flex-col">
                        <h1 className="text-base font-black text-white tracking-tight leading-none font-amiri">
                            تطبيق آجر
                        </h1>
                        <span className="text-[9px] font-bold text-zinc-400 font-sans tracking-wide">
                            الرفيق الإيماني الذكي
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/[0.05] hover:bg-white/[0.1] rounded-full border border-white/10 transition-colors">
                        <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
                        <span className="text-[10px] font-extrabold text-amber-300 font-sans">
                            Gemini UI
                        </span>
                    </div>
                </div>
            </header>
            
            {/* Main view container */}
            <main className="flex-1 flex flex-col overflow-hidden relative z-10 px-3 sm:px-4">
                {children}
            </main>
        </div>
    );
};

export default Layout;