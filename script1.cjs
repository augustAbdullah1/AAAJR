const fs = require('fs');
const path = require('path');

const tabsDir = path.join(__dirname, 'components/tabs');
let tasbihPath = path.join(tabsDir, 'TasbihTab.tsx');
let tasbihContent = fs.readFileSync(tasbihPath, 'utf8');

const sIdx = tasbihContent.indexOf('{/* Floating Top Header Controls */}');
const eIdx = tasbihContent.indexOf(')}', sIdx) + 2;

if (sIdx !== -1 && eIdx !== -1) {
    const oldHeader = tasbihContent.substring(sIdx, eIdx);
    
    const newTasbihHeader = `{/* Floating Top Header Controls */}
            {!isFocusMode && (
                <div className="absolute top-2 md:top-4 lg:top-8 left-0 right-0 px-4 w-full flex justify-center z-50">
                    <UnifiedHeader 
                        title="المسبحة الإلكترونية" 
                        subtitle="تسهيل العبادة" 
                        icon={<Target className="w-5 h-5" />} 
                        color={settings.primaryColor || '#D4AF37'}
                        rightContent={
                            <div className="flex items-center gap-1.5">
                                <motion.button 
                                    onClick={() => {
                                        if ('vibrate' in navigator) navigator.vibrate(20);
                                        setIsControlsOpen(true);
                                    }}
                                    whileTap={{ scale: 0.9 }}
                                    className="w-8 h-8 rounded-xl flex items-center justify-center bg-[var(--theme-accent)] text-black font-bold"
                                >
                                    <Plus className="w-4 h-4" strokeWidth={3} />
                                </motion.button>
                                <motion.button 
                                    onClick={() => {
                                        if ('vibrate' in navigator) navigator.vibrate(20);
                                        setCelestialAuraEnabled(!celestialAuraEnabled);
                                    }}
                                    whileTap={{ scale: 0.9 }}
                                    className={\`w-8 h-8 rounded-xl flex items-center justify-center border \${celestialAuraEnabled ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' : 'bg-gray-50/80 dark:bg-zinc-800/50 text-gray-400 border-gray-100 dark:border-zinc-800'}\`}
                                >
                                    <Sparkles size={14} className={celestialAuraEnabled ? 'animate-pulse' : ''} />
                                </motion.button>
                                <motion.button 
                                    onClick={() => {
                                        if ('vibrate' in navigator) navigator.vibrate(15);
                                        setIsDhikrSelectOpen(true);
                                    }}
                                    whileTap={{ scale: 0.9 }}
                                    className="w-8 h-8 rounded-xl bg-gray-50/80 dark:bg-zinc-800/50 border border-gray-100 dark:border-zinc-800 flex items-center justify-center text-gray-500"
                                >
                                    <LayoutGrid size={14} />
                                </motion.button>
                            </div>
                        }
                    />
                </div>
            )}`;

    tasbihContent = tasbihContent.substring(0, sIdx) + newTasbihHeader + tasbihContent.substring(eIdx);
    
    if (!tasbihContent.includes('import { UnifiedHeader }')) {
        tasbihContent = tasbihContent.replace(/import \{ motion.*\} from \'framer-motion\';/, "import { motion, AnimatePresence, useAnimation } from 'framer-motion';\nimport { UnifiedHeader } from '../ui/UnifiedHeader';");
    }
    fs.writeFileSync(tasbihPath, tasbihContent);
    console.log('Fixed TasbihTab');
}
