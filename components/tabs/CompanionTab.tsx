import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Sparkles, 
    Send, 
    Bot, 
    History, 
    Brain, 
    Zap, 
    MessageSquare, 
    ChevronLeft, 
    Settings as SettingsIcon,
    RefreshCw,
    AlertCircle,
    User,
    Calendar,
    ArrowRight
} from 'lucide-react';
import { Profile, Settings, ActivityItem } from '../../types';
import { logActivity } from '../../services/activityService';

interface CompanionTabProps {
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    settings: Settings;
    setIsTabBarVisible: (visible: boolean) => void;
}

const CompanionTab: React.FC<CompanionTabProps> = ({ profile, setProfile, settings, setIsTabBarVisible }) => {
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [activeSubTab, setActiveSubTab] = useState<'chat' | 'insights' | 'history'>('chat');
    const [error, setError] = useState<string | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    const companion = profile.companion || {
        name: 'نبراس',
        personality: 'صديق ورفيق درب روحي',
        memory: [],
        chatHistory: []
    };

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [companion.chatHistory, isTyping]);

    const handleSendMessage = async () => {
        if (!input.trim() || isTyping) return;

        const userMessage = input.trim();
        setInput('');
        setError(null);

        // Add user message to local state immediately
        const newUserChatHistory: any[] = [
            ...(companion.chatHistory || []),
            { role: 'user', parts: [{ text: userMessage }] }
        ];

        setProfile(prev => ({
            ...prev,
            companion: {
                ...companion,
                chatHistory: newUserChatHistory
            }
        }));

        setIsTyping(true);

        // Simulate a warm natural typing duration
        setTimeout(() => {
            let replyText = "";
            const lowerMsg = userMessage.toLowerCase();

            if (lowerMsg.includes("خشوع") || lowerMsg.includes("صلاة") || lowerMsg.includes("الصلاة")) {
                replyText = `الخشوع هو روح الصلاة وسر قبولها يا ${profile.name || "رفيقي"}. لزيادة خشوعك وحضور قلبك:\n\n1. استعد للصلاة قبل الأذان بدقائق وتوضأ بسبوغ وعناية.\n2. ردد الأذان بقلب حاضر واستحضر وقوفك بين يدي مالك الملك.\n3. صلِّ صلاة مودِّع، واقرأ آيات جديدة لا تقرؤها دائماً لتتدبر كلماتها.\n4. لا تستعجل في السجود والركوع؛ بل طمئن عظامك وادعُ ربك بصدق.`;
            } else if (lowerMsg.includes("نصيحة") || lowerMsg.includes("انصحني") || lowerMsg.includes("توجيه")) {
                const advices = [
                    "الاستغفار مفتاح لكل مغلق وطارد للهم والغم. ردد بقلب حاضر 'أستغفر الله العظيم وأتوب إليه' خمسين مرة الآن لتشعر بطمأنينة فائقة.",
                    "الكلمة الطيبة والتبسم في وجوه الناس هي صدقة جارية تبعث الأمل والتفاؤل. اجعل لسانك اليوم بلسماً لكل من تقابله.",
                    "المداومة على صغار الأعمال الصالحة أحب إلى الله من التكلّف. حافظ على ركعتي الضحى أو ركعة الوتر اليوم ففيهما خير عظيم.",
                    "أعظم تجارة هي سلامة الصدر؛ سامح من أساء إليك ونظّف قلبك ليرتاح جسدك وفكرك بالدنيا والآخرة."
                ];
                const randomAdvice = advices[Math.floor(Math.random() * advices.length)];
                replyText = `نصيحتي لك اليوم يا ${profile.name || "رفيقي"} هي:\n\n${randomAdvice}\n\nوفقك الله لمرضاته وجعلك من المقبولين. ✨`;
            } else if (lowerMsg.includes("قرآن") || lowerMsg.includes("ورد") || lowerMsg.includes("تلاوة")) {
                replyText = `وردك اليومي من القرآن الكريم هو ربيع قلبك ونور دربك يا ${profile.name || "رفيقي"}.\n\nلا تجعل يومك يمر دون أن تقرأ فيه ولو صفحة واحدة بتدبر وتأنٍ. القرآن يشفع لأصحابه يوم القيامة، فليكن جليسك ورفيقك الدائم وعاهد ربك على المداومة عليه.`;
            } else {
                replyText = `يا رفيقي الطيب ${profile.name || "العزيز"}، يسعدني جداً تواصلك معي.\n\nتذكر دائماً أن الله غفور رحيم يحب التقرب إليه بأحب الأعمال وإن قلّت، فاجعل لنفسك نصيباً من الذكر والدعاء وتوكل عليه في سائر شؤونك. أنا هنا دائماً لأذكرك ونرتقي معاً في درجات الإيمان والسكينة. ✦`;
            }

            setProfile(prev => ({
                ...prev,
                companion: {
                    ...companion,
                    chatHistory: [
                        ...newUserChatHistory,
                        { role: 'model', parts: [{ text: replyText }] }
                    ]
                }
            }));

            // Log activity
            logActivity(profile, setProfile, {
                type: 'action',
                target: 'تحدث مع الرفيق',
                value: 1,
                detail: userMessage.substring(0, 30) + '...'
            });

            setIsTyping(false);
        }, 1200);
    };

    const getActivityIcon = (type: string) => {
        switch (type) {
            case 'read': return <History className="text-emerald-400" />;
            case 'tasbih': return <RefreshCw className="text-blue-400" />;
            case 'dua': return <Zap className="text-purple-400" />;
            case 'prayer': return <Calendar className="text-amber-400" />;
            default: return <User className="text-slate-400" />;
        }
    };

    const renderChat = () => (
        <div className="flex flex-col h-full overflow-y-auto custom-scroll relative">
            <div 
                ref={scrollRef}
                className="px-4 py-6 space-y-4 custom-scroll"
            >
                {companion.chatHistory.length === 0 && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center py-12 px-6"
                    >
                        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[var(--theme-accent)]/20 to-transparent flex items-center justify-center mx-auto mb-6 shadow-xl border border-[var(--card-border)]">
                            <Sparkles className="w-10 h-10 text-[var(--theme-accent)]" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">أهلاً بك يا {profile.name}</h3>
                        <p className="text-[var(--card-text-muted)] p-2">أنا رفيقك {companion.name}. كيف يمكنني مساعدتك اليوم في رحلتك الروحية؟</p>
                        
                        <div className="grid grid-cols-1 gap-2 mt-8">
                            {['كيف أحسن من خشوعي؟', 'أريد نصيحة لليوم', 'ذكرني بورد القرآن'].map((suggestion, i) => (
                                <button 
                                    key={`suggestion-${i}`}
                                    onClick={() => setInput(suggestion)}
                                    className="bg-[var(--card-bg)] border border-[var(--card-border)] p-3 rounded-2xl text-sm text-right hover:border-[var(--theme-accent)] transition-colors"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}

                {companion.chatHistory.map((chat, idx) => (
                    <motion.div 
                        key={`message-${idx}`}
                        initial={{ opacity: 0, x: chat.role === 'user' ? -10 : 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`max-w-[85%] p-4 rounded-3xl text-sm leading-relaxed shadow-sm border ${
                            chat.role === 'user' 
                                ? 'bg-[var(--theme-accent)] text-[var(--card-text)] border-transparent rounded-br-none' 
                                : 'bg-[var(--card-bg)] text-[var(--card-text)] border-[var(--card-border)] rounded-bl-none '
                        }`}>
                            {chat.parts[0].text}
                        </div>
                    </motion.div>
                ))}

                {isTyping && (
                    <div className="flex justify-start">
                        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-4 rounded-3xl rounded-bl-none flex gap-1">
                            <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-[var(--theme-accent)] rounded-full" />
                            <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-[var(--theme-accent)] rounded-full" />
                            <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-[var(--theme-accent)] rounded-full" />
                        </div>
                    </div>
                )}

                {error && (
                    <div className="flex justify-center p-2">
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs p-2 rounded-xl flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" /> {error}
                        </div>
                    </div>
                )}
            </div>

            <div className="p-4 bg-transparent border-t border-[var(--card-border)]/10">
                <div className="relative flex items-center gap-2 bg-[var(--card-bg)] border border-[var(--card-border)] p-1.5 rounded-3xl shadow-lg ">
                    <input 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="تحدث مع رفيقك الروحي..."
                        className="flex-1 bg-transparent border-none outline-none px-4 py-2 text-sm text-[var(--card-text)] placeholder:text-[var(--card-text-muted)]/50"
                        dir="rtl"
                    />
                    <button 
                        onClick={handleSendMessage}
                        disabled={!input.trim() || isTyping}
                        className="bg-[var(--theme-accent)] text-[var(--card-text)] w-10 h-10 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                    >
                        <Send className="w-5 h-5 -rotate-90" />
                    </button>
                </div>
            </div>
        </div>
    );

    const renderInsights = () => (
        <div className="p-6 space-y-6 overflow-y-auto custom-scroll h-full pb-32">
            <div className="bg-gradient-to-br from-[var(--theme-accent)]/10 to-transparent p-6 rounded-3xl border border-[var(--theme-accent)]/20">
                <div className="flex items-center gap-3 mb-4">
                    <Brain className="w-6 h-6 text-[var(--theme-accent)]" />
                    <h3 className="text-lg font-bold">رؤية الرفيق</h3>
                </div>
                <p className="text-sm text-[var(--card-text-muted)] leading-relaxed italic">
                    "أرى أنك تحافظ على صلواتك في وقتها هذا الأسبوع، استمر على هذا النهج ففيه حياة القلب ونور الوجه."
                </p>
            </div>

            <div className="space-y-4">
                <h4 className="text-sm font-bold text-[var(--card-text-muted)] px-2 uppercase tracking-widest">توجيهات مخصصة</h4>
                {[
                    { title: 'التركيز على التدبر', desc: 'لقد قرأت 5 صفحات اليوم، جرب المرة القادمة أن تقرأ صفحة واحدة مع تفسيرها.', complexity: 'بسيط' },
                    { title: 'زيادة الأذكار', desc: 'معدل تسبيحك قل بنسبة 20%، ردد "سبحان الله" في وقت فراغك القادم.', complexity: 'مهم' }
                ].map((insight, i) => (
                    <motion.div 
                        key={i}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-[var(--card-bg)] p-5 rounded-3xl border border-[var(--card-border)] shadow-sm"
                    >
                        <div className="flex justify-between items-start mb-2">
                            <h5 className="font-bold text-[var(--card-text)]">{insight.title}</h5>
                            <span className="text-[10px] bg-[var(--theme-accent)]/10 text-[var(--theme-accent)] px-2 py-0.5 rounded-full">{insight.complexity}</span>
                        </div>
                        <p className="text-xs text-[var(--card-text-muted)] line-clamp-2 leading-relaxed">{insight.desc}</p>
                    </motion.div>
                ))}
            </div>
        </div>
    );

    const renderHistory = () => (
        <div className="p-6 space-y-6 overflow-y-auto custom-scroll h-full pb-32">
            <div className="flex items-center justify-between px-2">
                <h4 className="text-sm font-bold text-[var(--card-text-muted)] uppercase tracking-widest">سجل الأثر</h4>
                <div className="text-[10px] font-bold text-[var(--card-text-muted)]/50">آخر 50 نشاطاً</div>
            </div>

            <div className="space-y-3 relative">
                <div className="absolute top-0 right-7 bottom-0 w-[1px] bg-[var(--card-border)]/10" />
                
                {profile.history?.length === 0 ? (
                    <div className="text-center py-20 opacity-50">
                        <History className="w-12 h-12 mx-auto mb-4 opacity-20" />
                        <p className="text-sm">لا يوجد سجل نشاط حتى الآن</p>
                    </div>
                ) : (
                    profile.history?.map((act, i) => (
                        <motion.div 
                            key={act.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="flex items-center gap-4 relative z-10"
                        >
                            <div className="w-14 h-14 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-center shadow-sm">
                                {getActivityIcon(act.type)}
                            </div>
                            <div className="flex-1 bg-[var(--card-bg)]/50 p-4 rounded-2xl border border-[var(--card-border)]/10">
                                <div className="flex justify-between items-start">
                                    <h5 className="text-xs font-bold text-[var(--card-text)]">{act.target}</h5>
                                    <span className="text-[9px] text-[var(--card-text-muted)]/50">
                                        {new Date(act.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                <p className="text-[10px] text-[var(--card-text-muted)] mt-1">{act.detail}</p>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );

    return (
        <div className="h-full w-full flex flex-col bg-transparent text-[var(--card-text)] overflow-hidden relative">
            {/* Header */}
            <div className="flex items-center justify-between p-6 pb-2 relative bg-transparent z-20">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[var(--theme-accent)] flex items-center justify-center text-[var(--card-text)] shadow-lg shadow-[var(--theme-accent-glow)]">
                        <Sparkles className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold font-amiri tracking-wide flex items-center gap-2">
                            {companion.name} <span className="text-[10px] font-bold bg-[var(--card-bg)] px-1.5 py-0.5 rounded-full text-[var(--theme-accent)]">مرشد</span>
                        </h1>
                        <p className="text-[10px] text-[var(--card-text-muted)]/50 mt-0.5">رفيقك الروحي وجليسك الإيماني • متصل الآن</p>
                    </div>
                </div>
                <button className="w-10 h-10 rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-center text-[var(--card-text-muted)] hover:text-[var(--theme-accent)] transition-colors ">
                    <SettingsIcon className="w-5 h-5" />
                </button>
            </div>

            {/* Sub-tabs Navigation */}
            <div className="flex px-6 gap-2 mt-4 z-20">
                {[
                    { id: 'chat', label: 'المحادثة', icon: MessageSquare },
                    { id: 'insights', label: 'الرؤى', icon: Brain },
                    { id: 'history', label: 'السجل', icon: History }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveSubTab(tab.id as any)}
                        className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-3xl transition-all relative ${
                            activeSubTab === tab.id 
                                ? 'bg-[var(--card-bg)] border border-[var(--card-border)] shadow-sm' 
                                : 'opacity-40 hover:opacity-100'
                        }`}
                    >
                        <tab.icon className={`w-5 h-5 ${activeSubTab === tab.id ? 'text-[var(--theme-accent)]' : ''}`} />
                        <span className="text-[9px] font-black uppercase tracking-widest">{tab.label}</span>
                        {activeSubTab === tab.id && (
                            <motion.div layoutId="active-subtab" className="absolute -bottom-1 w-1 h-1 bg-[var(--theme-accent)] rounded-full" />
                        )}
                    </button>
                ))}
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-hidden relative z-10 mt-2">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeSubTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="h-full"
                    >
                        {activeSubTab === 'chat' && renderChat()}
                        {activeSubTab === 'insights' && renderInsights()}
                        {activeSubTab === 'history' && renderHistory()}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Subtle background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[radial-gradient(circle_at_center,var(--theme-accent-glow)_0%,transparent_70%)] pointer-events-none opacity-30 blur-[100px] z-0" />
        </div>
    );
};

export default CompanionTab;
