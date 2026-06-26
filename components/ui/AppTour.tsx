import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, X, Sparkles } from 'lucide-react';

interface TourStep {
    targetId: string;
    title: string;
    description: string;
    position: 'top' | 'bottom' | 'center';
}

const TOUR_STEPS: TourStep[] = [
    {
        targetId: 'tour-welcome',
        title: 'أهلاً بك في ضياء',
        description: 'رفيقك الذكي لرحلتك الروحانية بحلة جديدة كلياً.',
        position: 'center'
    },
    {
        targetId: 'tab-tasbih',
        title: 'السبحة المطورة',
        description: 'عداد ذكري مرن مع خيارات تخصيص متقدمة تتناسب مع احتياجاتك اليومية.',
        position: 'top'
    },
    {
        targetId: 'tour-home-widgets',
        title: 'الوصول السريع',
        description: 'بطاقات مصغرة مصممة خصيصاً لتناسب شاشة هاتفك وتسهل وصولك للميزات.',
        position: 'bottom'
    }
];

export const AppTour: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [isVisible, setIsVisible] = useState(false);
    const [coords, setCoords] = useState({ top: 0, left: 0, width: 0, height: 0 });

    useEffect(() => {
        const timer = setTimeout(() => setIsVisible(true), 1500);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        const updateCoords = () => {
            const step = TOUR_STEPS[currentStep];
            const element = document.getElementById(step.targetId);
            if (element) {
                const rect = element.getBoundingClientRect();
                setCoords({
                    top: rect.top,
                    left: rect.left,
                    width: rect.width,
                    height: rect.height
                });
            } else {
                // Centered fallback
                setCoords({
                    top: window.innerHeight / 2 - 50,
                    left: window.innerWidth / 2 - 50,
                    width: 100,
                    height: 100
                });
            }
        };

        updateCoords();
        window.addEventListener('resize', updateCoords);
        return () => window.removeEventListener('resize', updateCoords);
    }, [currentStep, isVisible]);

    const handleNext = () => {
        if (currentStep < TOUR_STEPS.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            handleClose();
        }
    };

    const handleClose = () => {
        setIsVisible(false);
        setTimeout(onComplete, 500);
    };

    if (!isVisible) return null;

    const step = TOUR_STEPS[currentStep];

    return (
        <div className="fixed inset-0 z-[1000] pointer-events-auto">
            {/* Backdrop with Hole */}
            <svg className="absolute inset-0 w-full h-full">
                <defs>
                    <mask id="tour-mask">
                        <rect width="100%" height="100%" fill="white" />
                        <motion.rect 
                            animate={{ 
                                x: coords.left - 10, 
                                y: coords.top - 10, 
                                width: coords.width + 20, 
                                height: coords.height + 20,
                                rx: 20
                            }}
                            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                            fill="black" 
                        />
                    </mask>
                </defs>
                <rect width="100%" height="100%" fill="rgba(0,0,0,0.8)" mask="url(#tour-mask)" />
            </svg>

            {/* Content Card */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ 
                        opacity: 1, 
                        scale: 1, 
                        y: 0,
                        top: step.position === 'top' ? coords.top - 180 : step.position === 'bottom' ? coords.top + coords.height + 20 : window.innerHeight / 2 - 100,
                        left: step.position === 'center' ? window.innerWidth / 2 - 160 : Math.max(20, Math.min(window.innerWidth - 300, coords.left + coords.width / 2 - 140))
                    }}
                    exit={{ opacity: 0, scale: 0.9, y: 10 }}
                    className="absolute w-[280px] bg-[#121212] border border-[var(--card-border)] rounded-3xl p-6 shadow-2xl z-[1001]"
                >
                    <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-xl bg-[var(--theme-accent)]/10 flex items-center justify-center text-[var(--theme-accent)]">
                            <Sparkles className="w-4 h-4" />
                        </div>
                        <h4 className="font-black text-white text-lg font-amiri">{step.title}</h4>
                    </div>
                    
                    <p className="text-[var(--card-text-muted)] text-sm leading-relaxed mb-6 font-medium">
                        {step.description}
                    </p>

                    <div className="flex items-center justify-between">
                        <div className="flex gap-1">
                            {TOUR_STEPS.map((_, i) => (
                                <div 
                                    key={i} 
                                    className={`h-1 rounded-full transition-all ${i === currentStep ? 'w-4 bg-[var(--theme-accent)]' : 'w-1 bg-[var(--card-bg)]'}`} 
                                />
                            ))}
                        </div>
                        
                        <div className="flex items-center gap-2">
                            <button 
                                onClick={handleClose}
                                className="px-3 py-2 text-xs font-bold text-[var(--card-text-muted)] hover:text-white transition-colors"
                            >
                                تخطي
                            </button>
                            <button 
                                onClick={handleNext}
                                className="h-10 px-4 rounded-xl bg-white text-black flex items-center gap-2 font-black text-xs hover:bg-[var(--card-bg)] active:scale-95 transition-all"
                            >
                                {currentStep === TOUR_STEPS.length - 1 ? 'ابدأ الآن' : 'التالي'}
                                <ChevronRight className="w-4 h-4 ml-[-4px]" />
                            </button>
                        </div>
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
};
