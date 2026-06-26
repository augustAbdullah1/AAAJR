import React from 'react';

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    return (
        <div className="w-full h-full max-w-lg mx-auto flex flex-col relative overflow-hidden pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
            {/* Subtle background accents */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-purple-900/10 blur-[80px] rounded-full pointer-events-none"></div>
            <div className="absolute bottom-20 left-0 w-32 h-32 bg-purple-900/5 blur-[60px] rounded-full pointer-events-none"></div>
            
            <header className="h-12 px-4 flex justify-between items-center z-10 shrink-0">
                <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-500 shadow-[0_0_10px_#7c3aed]"></div>
                    <h1 className="text-lg font-black text-white tracking-tight">آجر</h1>
                </div>
                <div className="px-2.5 py-0.5 bg-[var(--card-bg)] rounded-full border border-[var(--card-border)]">
                    <span className="text-[9px] font-bold text-[var(--card-text-muted)] uppercase tracking-widest">Premium Edition</span>
                </div>
            </header>
            
            <main className="flex-1 flex flex-col overflow-hidden relative z-10 px-4">
                {children}
            </main>
        </div>
    );
};

export default Layout;