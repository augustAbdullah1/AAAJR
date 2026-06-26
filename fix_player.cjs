const fs = require('fs');
const path = require('path');
const p = path.join(__dirname, 'components/tabs/QuranRadioTab.tsx');
let content = fs.readFileSync(p, 'utf8');

const regex = /\{\/\* Ultra-design Vinyl Vinyl\/Equalizer Player Section \*\/\}([\s\S]*?)<\/AnimatePresence>/;
const match = content.match(regex);

if (match) {
    let replaced = content.replace(match[0], '');
    const newPlayerFixed = `
            {/* Ultra-design Vinyl Vinyl/Equalizer Player Section */}
            <AnimatePresence>
                {playing && currentStation && (
                    <div className="fixed bottom-[80px] left-4 right-4 z-[150] max-w-lg mx-auto pointer-events-auto">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 15 }}
                            className="bg-white/95 dark:bg-black/80 backdrop-blur-3xl border border-gray-100 dark:border-zinc-800/80 rounded-[32px] p-4 shadow-2xl relative overflow-hidden flex flex-col items-center"
                        >
                            {/* Inner ambient light shine */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-[50px] pointer-events-none" />

                            <div className="w-full flex items-center justify-between px-2">
                                {/* Small Disc Profile */}
                                <div className="w-14 h-14 shrink-0 relative flex justify-center items-center mr-3">
                                    <div className="absolute inset-0 rounded-full border-4 border-dashed border-amber-500/20 animate-[spin_12s_linear_infinite]" />
                                    <div className="w-10 h-10 bg-zinc-900 rounded-full flex justify-center items-center border-4 border-zinc-800">
                                        <Music className="w-3 h-3 text-amber-400" />
                                    </div>
                                    {buffering && (
                                        <div className="absolute inset-0 flex justify-center items-center">
                                            <div className="w-10 h-10 rounded-full border border-t-amber-400 animate-spin z-10" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 text-right ml-4 max-w-[65%]">
                                     <h2 className="text-[15px] font-black font-amiri text-gray-900 dark:text-white leading-normal truncate">
                                         {currentStation.name}
                                     </h2>
                                     <div className="flex items-center gap-1.5 mt-0.5">
                                         <span className={\`w-1.5 h-1.5 rounded-full \${buffering ? 'bg-amber-500 animate-pulse' : 'bg-emerald-400 animate-ping'}\`} />
                                         <span className="text-[8.5px] font-black uppercase text-amber-400 font-mono tracking-wider">
                                             {buffering ? 'جاري التحميل...' : 'بث مباشر حي'}
                                         </span>
                                     </div>
                                </div>
                            </div>
                            
                            {/* Listening session */}
                            <div className="w-full flex justify-between items-center mt-4 px-4">
                                <span className="text-[9px] font-mono text-gray-500 dark:text-zinc-400 tracking-wider">
                                    الجلسة الحالية:
                                </span>
                                <span className="text-amber-400 font-bold font-mono text-xs">{formatDuration(listeningSessionDuration)}</span>
                            </div>

                            <div className="w-full flex items-center justify-between mt-3 mb-1 px-4">
                                <button 
                                    onClick={() => handleShareTrack(currentStation)}
                                    className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 dark:bg-zinc-900/50 border border-gray-100 dark:border-zinc-800 text-gray-500 hover:text-gray-900 dark:text-zinc-400 dark:hover:text-white"
                                >
                                    <Share2 size={16} />
                                </button>
                                
                                <button 
                                    onClick={() => togglePlay(currentStation)}
                                    className="w-14 h-14 rounded-full bg-amber-400 text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg shadow-amber-400/20"
                                >
                                    <Pause size={24} fill="currentColor" />
                                </button>

                                <button 
                                    onClick={() => setIsSleepModalOpen(true)}
                                    className={\`w-10 h-10 flex items-center justify-center rounded-full transition-all border \${sleepMinutes ? 'bg-amber-400/10 text-amber-400 border-amber-400/30' : 'bg-gray-50 dark:bg-zinc-900/50 border-gray-100 dark:border-zinc-800 text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white'}\`}
                                >
                                    <Clock size={16} />
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Float notification alerts toast */}
`;
    replaced = replaced.replace('{/* Float notification alerts toast */}', newPlayerFixed);
    fs.writeFileSync(p, replaced);
    console.log('Fixed player position');
} else {
    console.log('Regex match failed');
    console.log(content.substring(content.indexOf('Ultra-design'), content.indexOf('Ultra-design') + 200));
}
