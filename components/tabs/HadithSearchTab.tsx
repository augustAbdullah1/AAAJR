import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Search, ExternalLink, BookOpen, Heart, Copy, Share2, 
    Sparkles, AlertCircle, Bookmark, RefreshCw, X, Check, 
    Filter, Tag, HelpCircle, ChevronRight, CheckCircle2,
    ShieldCheck
} from 'lucide-react';
import { UnifiedHeader } from '../ui/UnifiedHeader';
import { FinderSearch } from '../ui/FinderSearch';
import { logActivity } from '../../services/activityService';
import { toArabicNumerals } from '../../translations';
import type { Profile } from '../../types';
import CardShareModal, { CardShareData } from '../share/CardShareModal';

interface HadithSearchTabProps {
    onBack: () => void;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    initialQuery?: string;
    onClearInitialQuery?: () => void;
}

interface SavedHadith {
    id: string;
    query: string;
    text: string;
    date: string;
}

const HADITH_CATEGORIES = [
    { id: 'all', label: 'الكل', icon: '✨' },
    { id: 'faith', label: 'العقيدة والإيمان', icon: '🕋', query: 'الإيمان بالله والقدر' },
    { id: 'character', label: 'الأخلاق والبر', icon: '🌸', query: 'حسن الخلق والبر' },
    { id: 'worship', label: 'الصلاة والذكر', icon: '📿', query: 'فضل الصلاة والذكر' },
    { id: 'patience', label: 'الصبر والفرَج', icon: '🕊️', query: 'الصبر عند البلاء' },
    { id: 'repentance', label: 'التوبة والاستغفار', icon: '💧', query: 'فضل الاستغفار والتوبة' }
];

const PRESET_QUICK_SEARCHES = [
    "إنما الأعمال بالنيات",
    "احفظ الله يحفظك",
    "من سلك طريقا يبتغي فيه علما",
    "لا تغضب",
    "صنع المعروف يقوّي مصارع السوء",
    "دع ما يريبك إلى ما لا يريبك"
];

const OFFLINE_HADITH_DATABASE = [
    {
        keywords: ['الأعمال', 'النيات', 'النية', 'نية', 'بالنيات'],
        matn: 'عن أمير المؤمنين عمر بن الخطاب رضي الله عنه قال: سمعت رسول الله صلى الله عليه وسلم يقول: «إنَّما الأعمالُ بالنِّيّاتِ، وإنَّما لِكُلِّ امرِئٍ ما نَوَى، فَمَن كانَتْ هِجْرَتُهُ إلى اللهِ ورَسولِهِ فهِجْرَتُهُ إلى اللهِ ورَسولِهِ، ومَن كانَتْ هِجْرَتُهُ لدُنْيا يُصِيبُها أوِ امْرَأَةٍ يَنْكِحُها فهِجْرَتُهُ إلى ما هاجَرَ إلَيْهِ».',
        rawi: 'عمر بن الخطاب',
        muhaddith: 'البخاري ومسلم',
        source: 'صحيح البخاري (1) وصحيح مسلم (1907)',
        hukm: 'صحيح متفق عليه'
    },
    {
        keywords: ['احفظ', 'احفظ الله', 'تجد', 'تعرف', 'الرخاء', 'الشدة', 'يحفظك'],
        matn: 'عن عبد الله بن عباس رضي الله عنهما قال: كنت خلف النبي صلى الله عليه وسلم يوماً فقال: «يا غُلامُ إنِّي أُعلِّمُكَ كَلِماتٍ: احْفَظِ اللهَ يَحْفَظْكَ، احْفَظِ اللهَ تَجِدْهُ تُجاهَكَ، إذا سَأَلْتَ فَاسْأَلِ اللهَ، وإذا اسْتَعَنْتَ فَاسْتَعِنْ باللهِ، واعْلَمْ أنَّ الأُمَّةَ لَوِ اجْتَمَعَتْ علَى أنْ يَنْفَعُوكَ بشَيءٍ لَمْ يَنْفَعُوكَ إلَّا بشَيءٍ قَدْ كَتَبَهُ اللهُ لَكَ، وإنِ اجْتَمَعُوا علَى أنْ يَضُرُّوكَ بشَيءٍ لَمْ يَضُرُّوكَ إلَّا بشَيءٍ قَدْ كَتَبَهُ اللهُ عَلَيْكَ، رُفِعَتِ الأَقْلامُ وجَفَّتِ الصُّحُفُ».',
        rawi: 'عبد الله بن عباس',
        muhaddith: 'الترمذي',
        source: 'سنن الترمذي (2516)',
        hukm: 'حسن صحيح'
    },
    {
        keywords: ['طريقا', 'علما', 'علم', 'يلتمس', 'العلماء'],
        matn: 'عن أبي هريرة رضي الله عنه أن رسول الله صلى الله عليه وسلم قال: «وَمَن سَلَكَ طَرِيقًا يَلْتَمِسُ فيه عِلْمًا، سَهَّلَ اللَّهُ له به طَرِيقًا إلى الجَنَّةِ، وَما اجْتَمَعَ قَوْمٌ في بَيْتٍ مِن بُيُوتِ اللهِ، يَتْلُونَ كِتَابَ اللهِ، وَيَتَدَارَسُونَهُ بَيْنَهُمْ، إلَّا نَزَلَتْ عَلَيْهِمِ السَّكِينَةُ، وَغَشِيَتْهُمُ الرَّحْمَةُ وَحَفَّتْهُمُ المَلَائِكَةُ، وَذَكَرَهُمُ اللَّهُ فِيمَن عِنْدَهُ».',
        rawi: 'أبو هريرة',
        muhaddith: 'مسلم',
        source: 'صحيح مسلم (2699)',
        hukm: 'صحيح'
    },
    {
        keywords: ['تغضب', 'الغضب', 'لا تغضب', 'أوصني'],
        matn: 'عن أبي هريرة رضي الله عنه أن رجلاً قال للنبي صلى الله عليه وسلم: أوصني، قال: «لا تَغْضَبْ»، فَرَدَّدَ مِرَارًا، قَالَ: «لا تَغْضَبْ».',
        rawi: 'أبو هريرة',
        muhaddith: 'البخاري',
        source: 'صحيح البخاري (6116)',
        hukm: 'صحيح'
    },
    {
        keywords: ['المعروف', 'صنع المعروف', 'صدقة', 'مصارع'],
        matn: 'عن أنس بن مالك رضي الله عنه قال: قال رسول الله صلى الله عليه وسلم: «صَنَائِعُ المَعْرُوفِ تَقِي مَصَارِعَ السُّوءِ، وَالصَّدَقَةُ خَفِيًّا تُطْفِئُ غَضَبَ الرَّبِّ، وَصِلَةُ الرَّحِمِ تَزِيدُ فِي العُمُرِ».',
        rawi: 'أنس بن مالك',
        muhaddith: 'الألباني / الطبراني',
        source: 'المعجم الأوسط للطبراني',
        hukm: 'حسن'
    },
    {
        keywords: ['دع', 'يريبك', 'الشبهات', 'الريب', 'الصدق'],
        matn: 'عن الحسن بن علي رضي الله عنهما قال: حفظت من رسول الله صلى الله عليه وسلم: «دَعْ ما يَرِيبُكَ إلى ما لا يَرِيبُكَ، فإنَّ الصِّدْقَ طُمَأْنِينَةٌ، وإنَّ الكَذِبَ رِيبَةٌ».',
        rawi: 'الحسن بن علي',
        muhaddith: 'الترمذي والنسائي',
        source: 'سنن الترمذي (2518)',
        hukm: 'صحيح'
    },
    {
        keywords: ['يسروا', 'اليسر', 'عسروا', 'بشروا'],
        matn: 'عن أنس بن مالك رضي الله عنه عن النبي صلى الله عليه وسلم قال: «يَسِّرُوا ولا تُعَسِّرُوا، وبَشِّرُوا ولا تُنَفِّرُوا».',
        rawi: 'أنس بن مالك',
        muhaddith: 'البخاري ومسلم',
        source: 'صحيح البخاري (69) وصحيح مسلم (1734)',
        hukm: 'صحيح متفق عليه'
    },
    {
        keywords: ['الصلاة', 'الصلاه', 'العماد', 'أول', 'يحاسب'],
        matn: 'عن أبي هريرة رضي الله عنه قال: سمعت رسول الله صلى الله عليه وسلم يقول: «إنَّ أَوَّلَ ما يُحَاسَبُ به العَبْدُ يَوْمَ القِيَامَةِ مِنْ عَمَلِهِ صَلَاتُهُ، فَإِنْ صَلُحَتْ فَقَدْ أَفْلَحَ وأَنْجَحَ، وإنْ فَسَدَتْ فَقَدْ خَابَ وخَسِرَ».',
        rawi: 'أبو هريرة',
        muhaddith: 'الترمذي',
        source: 'سنن الترمذي (413)',
        hukm: 'حسن صحيح'
    },
    {
        keywords: ['التوبة', 'توبة', 'استغفار', 'الاستغفار', 'يتوب'],
        matn: 'عن الأغر المزني رضي الله عنه أن رسول الله صلى الله عليه وسلم قال: «إنَّه لَيُغَانُ علَى قَلْبِي، وإنِّي لأَسْتَغْفِرُ اللَّهَ في اليَوْمِ مِئَةَ مَرَّةٍ».',
        rawi: 'الأغر المزني',
        muhaddith: 'مسلم',
        source: 'صحيح مسلم (2702)',
        hukm: 'صحيح'
    },
    {
        keywords: ['الأخلاق', 'الخلق', 'بعثت', 'مكارم'],
        matn: 'عن أبي هريرة رضي الله عنه أن رسول الله صلى الله عليه وسلم قال: «إنَّما بُعِثْتُ لِأُتَمِّمَ صَالِحَ الأَخْلَاقِ».',
        rawi: 'أبو هريرة',
        muhaddith: 'أحمد والبخاري في الأدب المفرد',
        source: 'مسند أحمد (8952)',
        hukm: 'صحيح'
    },
    {
        keywords: ['الإيمان', 'الايمان', 'أن تؤمن', 'الإسلام', 'جبريل'],
        matn: 'في حديث جبريل الشهير عن عمر بن الخطاب رضي الله عنه قال: «قالَ: فأخْبِرْنِي عَنِ الإيمانِ، قالَ: أنْ تُؤْمِنَ باللَّهِ، ومَلائِكَتِهِ، وكُتُبِهِ، ورُسُلِهِ، والْيَوْمِ الآخِرِ، وتُؤْمِنَ بالْقَدَرِ خَيْرِهِ وشَرِّهِ، قالَ: صَدَقْتَ».',
        rawi: 'عمر بن الخطاب',
        muhaddith: 'مسلم',
        source: 'صحيح مسلم (8)',
        hukm: 'صحيح'
    },
    {
        keywords: ['الصبر', 'عجبا', 'أمر المؤمن', 'البلاء'],
        matn: 'عن صهيب بن سنان رضي الله عنه قال: قال رسول الله صلى الله عليه وسلم: «عَجَبًا لأَمْرِ المُنْؤْمِنِ، إنَّ أَمْرَهُ كُلَّهُ خَيْرٌ، وليسَ ذاكَ لأَحَدٍ إلَّا لِلْمُؤْمِنِ، إنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ، فَكَانَ خَيْرًا لَهُ، وإنْ أَصَابَتْهُ ضَرَّاءُ صَبَرَ، فَكَانَ خَيْرًا لَهُ».',
        rawi: 'صهيب بن سنان',
        muhaddith: 'مسلم',
        source: 'صحيح مسلم (2999)',
        hukm: 'صحيح'
    }
];

const HadithSearchTab: React.FC<HadithSearchTabProps> = ({ 
    onBack, 
    profile, 
    setProfile, 
    initialQuery, 
    onClearInitialQuery 
}) => {
    const [query, setQuery] = useState(initialQuery || '');
    const [activeCategory, setActiveCategory] = useState<string>('all');
    const [results, setResults] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(false);
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [shareCardData, setShareCardData] = useState<CardShareData | null>(null);
    const [isCardShareOpen, setIsCardShareOpen] = useState(false);

    // Bookmarked Hadiths
    const [savedHadiths, setSavedHadiths] = useState<SavedHadith[]>(() => {
        try {
            return JSON.parse(localStorage.getItem('ajar_hadiths_favorites') || '[]');
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem('ajar_hadiths_favorites', JSON.stringify(savedHadiths));
    }, [savedHadiths]);

    useEffect(() => {
        if (initialQuery) {
            setQuery(initialQuery);
            handleSearch(initialQuery);
            if (onClearInitialQuery) {
                onClearInitialQuery();
            }
        }
    }, [initialQuery]);

    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(null), 3000);
    };

    const handleSearch = async (searchWord: string, e?: React.FormEvent) => {
        if (e) e.preventDefault();
        const activeWord = searchWord.trim();
        if (!activeWord) return;

        setQuery(activeWord);
        setIsLoading(true);
        setError(false);
        setResults('');

        let foundResultHtml: string | null = null;

        // Tier 1: Try local server proxy endpoint
        try {
            const localProxyUrl = `/api/proxy/dorar?skey=${encodeURIComponent(activeWord)}`;
            const res = await fetch(localProxyUrl);
            if (res.ok) {
                const data = await res.json();
                if (data && data.ahadith && data.ahadith.result) {
                    foundResultHtml = data.ahadith.result;
                }
            }
        } catch (e) {
            console.warn("Local proxy fetch failed, trying public fallbacks...", e);
        }

        // Tier 2: Public CORS proxies if local proxy didn't yield a result
        if (!foundResultHtml) {
            const publicProxies = [
                `https://api.allorigins.win/get?url=${encodeURIComponent(`https://dorar.net/dorar_api.json?skey=${encodeURIComponent(activeWord)}`)}`,
                `https://corsproxy.io/?${encodeURIComponent(`https://dorar.net/dorar_api.json?skey=${encodeURIComponent(activeWord)}`)}`
            ];

            for (const proxyUrl of publicProxies) {
                try {
                    const response = await fetch(proxyUrl);
                    if (response.ok) {
                        const data = await response.json();
                        let dorarData = data;
                        if (data.contents) {
                            try { dorarData = JSON.parse(data.contents); } catch {}
                        }
                        if (dorarData && dorarData.ahadith && dorarData.ahadith.result) {
                            foundResultHtml = dorarData.ahadith.result;
                            break;
                        }
                    }
                } catch (err) {
                    console.warn(`Public proxy failed for url ${proxyUrl}:`, err);
                }
            }
        }

        // Tier 3: Offline Hadith Database Fallback
        if (!foundResultHtml) {
            const queryLower = activeWord.toLowerCase();
            const matched = OFFLINE_HADITH_DATABASE.filter(item => 
                item.keywords.some(k => queryLower.includes(k.toLowerCase()) || k.toLowerCase().includes(queryLower)) ||
                item.matn.includes(activeWord)
            );

            if (matched.length > 0) {
                foundResultHtml = matched.map(m => `
                    <div class="hadith py-4 border-b border-white/10 font-amiri text-lg leading-loose">
                        <p class="text-purple-200 font-bold mb-3 select-text">«${m.matn}»</p>
                        <div class="info text-xs text-zinc-300 bg-white/[0.04] p-3.5 rounded-2xl space-y-1.5 font-sans border border-white/[0.08]">
                            <p><strong class="text-purple-300">الراوي:</strong> ${m.rawi}</p>
                            <p><strong class="text-purple-300">المحدث / المصدر:</strong> ${m.muhaddith} — ${m.source}</p>
                            <p><strong class="text-emerald-400">حكم الحديث:</strong> <span class="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 rounded-full font-black border border-emerald-500/30">${m.hukm}</span></p>
                        </div>
                    </div>
                `).join('');
            }
        }

        if (foundResultHtml) {
            setResults(foundResultHtml);
            logActivity(profile, setProfile, {
                type: 'search',
                target: 'الموسوعة الحديثية',
                detail: `بحث في الحديث عن: ${activeWord}`
            });
        } else {
            setResults('<div class="text-center text-zinc-400 py-12 font-sans font-bold">لا توجد نتائج مطابقة لمفهوم البحث. جرب البحث عن: النية، احفظ الله، العلم، الصلاة، الأخلاق، التوبة، الصبر.</div>');
        }

        setIsLoading(false);
    };

    const handleCopyResults = () => {
        if (!results) return;
        const tempElement = document.createElement('div');
        tempElement.innerHTML = results;
        const plainText = tempElement.innerText || tempElement.textContent || '';
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(plainText + "\n\n(منقول من تطبيق آجر - موسوعة الدرر السنية)");
            showToast("تم نسخ الحديث مع الحكم والتخريج إلى الحافظة!");
            if ('vibrate' in navigator) navigator.vibrate(10);
        }
    };

    const handleShareCard = (customText?: string, customTitle?: string) => {
        const textToUse = customText || results;
        if (!textToUse || textToUse.includes("لا توجد نتائج")) {
            showToast("لا توجد نتائج لمشاركتها");
            return;
        }
        const tempElement = document.createElement('div');
        tempElement.innerHTML = textToUse;
        const plainText = tempElement.innerText || tempElement.textContent || '';
        
        // Clean and compact hadith text for the card
        const cardContent = plainText.length > 320 ? plainText.slice(0, 320) + '...' : plainText;

        setShareCardData({
            type: 'hadith',
            title: customTitle || (query ? `حديث: ${query}` : 'حديث نبوي شريف'),
            subtitle: 'تخريج وتحقيق الحديث النبوي الشريف',
            content: cardContent,
            source: 'موسوعة الأحاديث النبوية • تطبيق آجر',
            badge: 'حديث شريف',
        });
        setIsCardShareOpen(true);
    };

    const handleSaveHadith = () => {
        if (!results || results.includes("لا توجد نتائج")) {
            showToast("لا توجد نتائج لحفظها");
            return;
        }

        const isAlreadySaved = savedHadiths.some(h => h.query === query);
        if (isAlreadySaved) {
            showToast("هذا الحديث محفوظ بالفعل في سجلك!");
            return;
        }

        const newHadith: SavedHadith = {
            id: Date.now().toString(),
            query: query,
            text: results,
            date: new Date().toLocaleDateString('ar-SA')
        };

        setSavedHadiths(prev => [newHadith, ...prev]);
        showToast("✓ تم حفظ الحديث في قائمة المحفوظات الخاصة بك");
        if ('vibrate' in navigator) navigator.vibrate(10);
    };

    const handleRemoveSaved = (id: string) => {
        setSavedHadiths(prev => prev.filter(h => h.id !== id));
        showToast("تمت إزالة الحديث من المحفوظات");
    };

    return (
        <div id="hadith-search-tab" className="flex flex-col h-full overflow-y-auto custom-scroll w-full bg-transparent text-white relative font-sans select-none pb-36" dir="rtl">
            {/* Ambient Material 3 Background Halos */}
            <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                <div className="absolute -top-12 right-1/4 w-80 sm:w-96 h-80 sm:h-96 bg-purple-500/10 rounded-full blur-[140px]" />
                <div className="absolute top-1/2 -left-12 w-72 sm:w-80 h-72 sm:h-80 bg-blue-500/10 rounded-full blur-[120px]" />
            </div>

            <div className="pt-3 w-full z-20 relative px-3.5 sm:px-5 max-w-xl mx-auto space-y-4">
                <UnifiedHeader 
                    title="السنن النبوية والموسوعة" 
                    subtitle="البحث في الأحاديث النبوية وتخريجها من الموسوعة الحديثية" 
                    icon={<Sparkles className="w-5 h-5 text-purple-400" />} 
                    color="#a855f7" 
                    onBack={onBack}
                />

                {/* M3 Search Bar */}
                <FinderSearch
                    value={query}
                    onChange={(val) => {
                        setQuery(val);
                        if (!val) setResults('');
                    }}
                    placeholder="ابحث بكلمة أو نص الحديث (مثل: الأعمال بالنيات)..."
                    buttonText="تحقق"
                    onSubmit={(e) => handleSearch(query, e)}
                    size="md"
                />

                {/* M3 Segmented Category Chips */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1.5 no-scrollbar scrollbar-none">
                    {HADITH_CATEGORIES.map((cat) => (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() => {
                                setActiveCategory(cat.id);
                                if (cat.query) handleSearch(cat.query);
                            }}
                            className={`px-4 py-2 rounded-full text-xs font-black transition-all whitespace-nowrap border flex items-center gap-1.5 cursor-pointer ${
                                activeCategory === cat.id
                                    ? 'bg-purple-500/25 text-purple-200 border-purple-500/40 shadow-xs'
                                    : 'bg-[#161822]/80 border-white/[0.08] text-zinc-400 hover:text-white'
                            }`}
                        >
                            <span>{cat.icon}</span>
                            <span>{cat.label}</span>
                        </button>
                    ))}
                </div>

                {/* M3 Quick Suggestions Card */}
                {!results && !isLoading && (
                    <div className="p-4 sm:p-5 rounded-[28px] bg-[#161822]/90 backdrop-blur-md border border-white/[0.08] space-y-3 shadow-sm">
                        <div className="flex items-center gap-2 text-xs font-black text-purple-300 font-sans">
                            <Tag size={15} className="text-purple-400" />
                            <span>أحاديث نبوية شهيرة للتحقق السريع:</span>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                            {PRESET_QUICK_SEARCHES.map((txt, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleSearch(txt)}
                                    className="text-xs font-bold text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-purple-500/40 px-3.5 py-2 rounded-2xl transition-all font-amiri active:scale-95 cursor-pointer"
                                >
                                    «{txt}»
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* M3 Loading State */}
                {isLoading && (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 bg-[#161822]/60 rounded-[28px] border border-white/[0.06]">
                        <RefreshCw size={30} className="text-purple-400 animate-spin" />
                        <p className="text-xs font-black text-zinc-300 font-sans">جاري الاستعلام والتحقق من الدرر السنية...</p>
                    </div>
                )}

                {/* M3 Error State */}
                {error && (
                    <div className="p-5 rounded-[28px] bg-rose-500/10 border border-rose-500/20 text-center space-y-3">
                        <AlertCircle size={32} className="text-rose-400 mx-auto" />
                        <h4 className="text-sm font-black text-rose-200 font-sans">تعذر الاتصال بالموسوعة الحديثية</h4>
                        <p className="text-xs text-zinc-400 font-sans">يرجى التأكد من اتصال الإنترنت ثم المحاولة مجدداً.</p>
                        <a
                            href={`https://dorar.net/hadith/search?q=${encodeURIComponent(query)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl text-xs font-black transition-colors"
                        >
                            <span>البحث مباشرة بموقع الدرر السنية</span>
                            <ExternalLink size={14} />
                        </a>
                    </div>
                )}

                {/* M3 Results Card */}
                {results && !isLoading && !error && (
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-5 sm:p-6 rounded-[28px] bg-[#161822]/95 backdrop-blur-md border border-purple-500/25 shadow-sm space-y-4"
                    >
                        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                            <span className="text-xs font-black text-purple-300 font-sans flex items-center gap-1.5">
                                <ShieldCheck size={16} className="text-purple-400" />
                                <span>نتائج التحقق والتخريج الحديثي</span>
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handleShareCard()}
                                    className="px-3 py-1.5 rounded-xl bg-purple-500/20 border border-purple-400/40 text-purple-200 hover:text-white text-xs font-black transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
                                    title="مشاركة الحديث كبطاقة مصممة"
                                >
                                    <Share2 size={14} />
                                    <span>مشاركة كبطاقة</span>
                                </button>
                                <button
                                    onClick={handleSaveHadith}
                                    className="px-3 py-1.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300 hover:text-white text-xs font-black transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
                                >
                                    <Heart size={14} className="text-rose-400" />
                                    <span>حفظ</span>
                                </button>
                                <button
                                    onClick={handleCopyResults}
                                    className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-300 hover:text-white text-xs font-black transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
                                >
                                    <Copy size={14} />
                                    <span>نسخ</span>
                                </button>
                                <button
                                    onClick={() => setResults('')}
                                    className="p-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-400 hover:text-white transition-all cursor-pointer"
                                    title="إغلاق النتائج"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        </div>

                        {/* Parsed Dorar HTML output */}
                        <div 
                            className="dorar-results-container text-zinc-100 font-amiri text-lg sm:text-xl leading-[2.3] select-text text-justify"
                            dangerouslySetInnerHTML={{ __html: results }}
                        />

                        <div className="pt-3 border-t border-white/[0.08] text-center">
                            <a
                                href={`https://dorar.net/hadith/search?q=${encodeURIComponent(query)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs text-purple-400 font-black hover:underline"
                            >
                                <span>متابعة التخريج المفصل بموقع الدرر السنية</span>
                                <ExternalLink size={13} />
                            </a>
                        </div>
                    </motion.div>
                )}

                {/* M3 Saved Hadiths Shelf */}
                {!results && !isLoading && (
                    <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs font-black text-white font-sans">
                                <Bookmark size={16} className="text-purple-400" />
                                <span>الأحاديث المحفوظة ({toArabicNumerals(savedHadiths.length)})</span>
                            </div>
                        </div>

                        {savedHadiths.length === 0 ? (
                            <div className="p-8 rounded-[28px] bg-[#161822]/80 border border-white/[0.08] text-center space-y-2.5">
                                <BookOpen size={34} className="text-zinc-600 mx-auto" />
                                <p className="text-xs font-black text-zinc-300">لا توجد أحاديث محفوظة في سجلك حالياً</p>
                                <p className="text-[11px] text-zinc-500 font-sans leading-relaxed">ابحث عن أي حديث شريف واحفظه للرجوع إليه بدون إنترنت</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {savedHadiths.map((item) => (
                                    <div key={item.id} className="p-4 sm:p-5 rounded-[26px] bg-[#161822]/90 border border-white/[0.08] space-y-3 shadow-sm">
                                        <div className="flex items-center justify-between border-b border-white/[0.06] pb-2.5">
                                            <span className="text-xs font-black text-purple-300 font-sans">بحث: «{item.query}»</span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] text-zinc-500 font-sans">{item.date}</span>
                                                <button
                                                    onClick={() => handleRemoveSaved(item.id)}
                                                    className="text-[11px] font-bold text-rose-400 hover:text-rose-300 bg-rose-500/10 px-2.5 py-1 rounded-xl border border-rose-500/20 active:scale-95 cursor-pointer"
                                                >
                                                    إزالة
                                                </button>
                                            </div>
                                        </div>
                                        <div 
                                            className="dorar-results-container text-zinc-300 font-amiri text-base leading-relaxed max-h-48 overflow-y-auto custom-scroll"
                                            dangerouslySetInnerHTML={{ __html: item.text }}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

            </div>

            {/* Floating M3 Toast Notification */}
            <AnimatePresence>
                {toastMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="fixed bottom-24 inset-x-4 max-w-md mx-auto z-50 bg-[#161822] border border-purple-500/30 p-3.5 rounded-2xl flex items-center gap-3 shadow-2xl text-right"
                    >
                        <CheckCircle2 className="w-5 h-5 text-purple-400 shrink-0" />
                        <p className="text-xs font-bold text-white font-sans">{toastMessage}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            <style>{`
                .dorar-results-container .hadith {
                    border-bottom: 1px solid rgba(255,255,255,0.06);
                    padding: 1rem 0;
                    font-family: 'Amiri', serif;
                }
                .dorar-results-container .hadith:last-child {
                    border-bottom: none;
                }
                .dorar-results-container .info {
                    font-size: 0.85rem;
                    color: rgba(255, 255, 255, 0.7);
                    margin-top: 0.75rem;
                    background: rgba(255,255,255,0.03);
                    padding: 0.85rem 1.1rem;
                    border-radius: 1rem;
                    border: 1px solid rgba(255,255,255,0.06);
                }
                .dorar-results-container .info span {
                    display: inline-block;
                    margin-left: 0.75rem;
                }
                .dorar-results-container .info span.primary {
                    color: #c084fc !important;
                    font-weight: 800;
                }
            `}</style>

            {/* Islamic Card Share Modal */}
            <CardShareModal
                isOpen={isCardShareOpen}
                onClose={() => setIsCardShareOpen(false)}
                data={shareCardData}
                isEnglish={false}
            />
        </div>
    );
};

export default HadithSearchTab;

