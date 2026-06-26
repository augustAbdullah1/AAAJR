import BackButton from '../ui/BackButton';
import { UnifiedHeader } from '../ui/UnifiedHeader';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toArabicNumerals } from '../../translations';
import { 
    ChevronLeft, 
    ChevronRight, 
    Compass, 
    BookOpen, 
    Users, 
    Sword, 
    Sparkles, 
    Music, 
    Globe, 
    MapPin, 
    History, 
    UserCheck, 
    Calendar,
    Award,
    Heart,
    BookOpenCheck,
    Volume2
} from 'lucide-react';

interface ArabChroniclesTabProps {
    onBack: () => void;
    settings?: any;
}

// Custom defined Arabic types
type HistoricalEra = 'jahiliyyah' | 'prophetic' | 'caliphs' | 'conquests' | 'poets';

const ArabChroniclesTab: React.FC<ArabChroniclesTabProps> = ({ onBack, settings }) => {
    const [selectedEra, setSelectedEra] = useState<HistoricalEra>('jahiliyyah');
    const [activeSubItemId, setActiveSubItemId] = useState<string>('caravan'); // Sub-item within the era

    const activeAccentColor = settings?.primaryColor || 'var(--theme-accent)'; // Golden premium defaults

    // Era static rich details
    const erasInfo = [
        {
            id: 'jahiliyyah' as HistoricalEra,
            name: 'العصر الجاهلي',
            period: 'ما قبل الإسلام (٥-٦ م)',
            badge: 'الفروسية وبلاغة الفصحى',
            desc: 'ديوان المفاخر وحكمة البادية ونشوء الروائع اللغوية التي مهدت لنزول المعجزة القرآنية الخالدة.',
            icon: Compass,
            color: 'from-amber-600/20 to-yellow-600/5',
            borderColor: 'border-amber-500/30'
        },
        {
            id: 'prophetic' as HistoricalEra,
            name: 'السيرة النبوية',
            period: '١٣ ق.هـ - ١١ هـ',
            badge: 'مطلع النور الإيماني',
            desc: 'العهد الذي غيّر وجه البشرية، من دياجير الظلام إلى مشارق الهداية والعدالة والتوحيد.',
            icon: BookOpen,
            color: 'from-emerald-600/20 to-teal-600/5',
            borderColor: 'border-emerald-500/30'
        },
        {
            id: 'caliphs' as HistoricalEra,
            name: 'الخلفاء الراشدين',
            period: '١١ هـ - ٤٠ هـ',
            badge: 'العدالة والشورى والمآثر',
            desc: 'العصر الذهبي لبناء أركان المجتمع الراشد وتأسيس دواوين الحكم ونشر سماحة الرسالة الحق الأبرار.',
            icon: Users,
            color: 'from-blue-600/20 to-sky-600/5',
            borderColor: 'border-blue-500/30'
        },
        {
            id: 'conquests' as HistoricalEra,
            name: 'الفتوحات الكبرى',
            period: '١٢ هـ - إلى أواخر الأموي',
            badge: 'إعجاز التحرير والتمكين',
            desc: 'تسيير كتائب السلم والعدالة لكسر أغلال قيصر وكبائر كسرى وتمكين الشعوب من فقه الهداية الفاضلة.',
            icon: Sword,
            color: 'from-rose-600/20 to-orange-600/5',
            borderColor: 'border-rose-500/30'
        },
        {
            id: 'poets' as HistoricalEra,
            name: 'شعراء وفصحاء العرب',
            period: 'ديوان العرب والبيان',
            badge: 'المعلقات وروائع البيان',
            desc: 'منارات الصنعة اللفظية، وسحر القوافي الجياشة البليغة التي رسمت أبهى لوحات النفس الشاعرة العفيفة.',
            icon: Music,
            color: 'from-purple-600/20 to-fuchsia-600/5',
            borderColor: 'border-purple-500/30'
        }
    ];

    // Data maps & visual points for each Era
    const eraVisualContent: Record<HistoricalEra, {
        title: string;
        mapLabel: string;
        nodes: Array<{
            id: string;
            title: string;
            subtitle: string;
            details: string[];
            coords?: { top: string; right: string }; // Custom mobile layout representation coordinates
            stats?: Record<string, string>;
            poetry?: { verses: string[]; author: string }; // Optional poetry sample
        }>
    }> = {
        jahiliyyah: {
            title: 'خريطة البادية: قوافل التجارة والأسواق الثقافية',
            mapLabel: 'تفاعليات التجارة وحروب العرب الشهيرة مسبقاً',
            nodes: [
                {
                    id: 'caravan',
                    title: 'رحلة الشتاء والصيف',
                    subtitle: 'شريان الحياة الاقتصادي لقريش',
                    details: [
                        'رحلة الشتاء: قوافل مجهزة تسير جنوباً لبلاد اليمن الدافئة لجلب التوابل والمنسوجات والحرير.',
                        'رحلة الصيف: تسير شمالاً قاصدة أرض الشام المباركة لجلب الحبوب والزيت وجلود الحيوانات.',
                        'هذا النظام التجاري الدقيق أرسى مكانة مكة كمركز مالي عتيد تحميه حرمة البيت الحرام.'
                    ],
                    coords: { top: '25%', right: '20%' },
                    stats: { 'التردد': 'مرتان سنوياً', 'الوجهة اليمانية': 'صنعاء وعدن', 'الوجهة الشامية': 'غزة وبصرى وهيكل بصرى' }
                },
                {
                    id: 'souq_ukaz',
                    title: 'سوق عكاظ التاريخي',
                    subtitle: 'برلمان العرب ومجمع البلغاء والأدباء',
                    details: [
                        'يقع شرق مكة، وهو أكبر مجمع موسمي تفرش فيه القبائل روائع أشعارها وبضائعها ومفاخرها.',
                        'تقام فيه مبادرات الصلح وتُفتدى فيه الأسرى، وينشد فيه كبار الشعراء مثل النابغة الجعدي وغيره.',
                        'شهد إلقاء خطب بليغة رسخت في عقول الأدباء والفرسان مثل خطبة قس بن ساعدة الإيادي الشهيرة.'
                    ],
                    coords: { top: '48%', right: '45%' },
                    stats: { 'الموقع': 'قرب الطائف', 'الزمان': 'ذو القعدة من كل عام', 'أهم الفنون': 'المساجلات والمبارزات المعرفية' }
                },
                {
                    id: 'war_theqar',
                    title: 'يوم ذي قار المأثور',
                    subtitle: 'أول انتصار تاريخي للعرب ضد الأعاجم',
                    details: [
                        'حدثت قرب الفرات بالعراق بعد غطرسة الإمبراطورية الفارسية الكسروية ومقتل النعمان بن المنذر.',
                        'اتحدت فيه قبائل العرب (على رأسهم بنو شيبان وبكر بن وائل) تحت راية موحدة لمواجهة الجيوش الضخمة.',
                        'يمثّل نقطة فارقة أثبتت للعرب قدرتهم على النصر بالعزيمة والتكاتف وهزيمة قفل الجيوش المدججة.'
                    ],
                    coords: { top: '75%', right: '15%' },
                    stats: { 'الزمان': 'حوالي ٦١٠ م', 'الموقع': 'البطحاء وجوار ذي قار', 'الأثر': 'تحطيم هيبة كسرى في تهامة والعراق' }
                }
            ]
        },
        prophetic: {
            title: 'منبسط السيرة: هجرة النور وتطهير المحاضر لإرساء الدولة',
            mapLabel: 'التأريخ الزمني لميلاد الأمة وبزوغ راية النور',
            nodes: [
                {
                    id: 'birth',
                    title: 'المولد الشريف وعام الفيل',
                    subtitle: 'مشرق الضياء والهندسة الكونية للرسالة',
                    details: [
                        'ولد المصطفى ﷺ يتيماً ليلة الاثنين من ربيـع الأول في مكة المكرمة في مطلع عام الفيل المبارك.',
                        'توفي والده عبدالله وهو جنين، وتوفيت والدته آمنة بنت وهب وهو في سن السادسة ليكفله جده و عمه.',
                        'عاش طفوٰلته ببادية بني سعد متجرداً في كنف الطبيعة، مرسخاً عذرية اللسان وعزة الطوية والصدق والوقار.'
                    ],
                    coords: { top: '15%', right: '35%' },
                    stats: { 'التاريخ': '١٢ ربيع الأول عام الفيل (٥٧٠ م)', 'المكان': 'مكة المكرمة - دار أبي طالب', 'الداية': 'الشفا أم عبدالرحمن بن عوف' }
                },
                {
                    id: 'revelation',
                    title: 'غار حراء ونزول الوحي العظيم',
                    subtitle: 'اقرأ باسم ربك الذي خلق',
                    details: [
                        'كان يتحنث ويخلو بربه في غار حراء طلباً للحق واستبصاراً لملوك السماوات بعيداً عن صخب الجاهلية.',
                        'في سن الأربعين، هبط الروح الأمين جبريل عليه السلام بقوله الحاسم: (اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ).',
                        'بدأت الدعوة سريّة لثلاث سنوات ترسيخاً لقلوب الأبرار، ثم صعد ﷺ جبل الصفا صادعاً بالأمر محتملاً الأذى.'
                    ],
                    coords: { top: '40%', right: '15%' },
                    stats: { 'الموقع': 'جبل النور بمكة', 'عمر النبي': '٤٠ عاماً هلالية', 'أول المؤمنين': 'خديجة الكبرى وأبو بكر وعلي وفاطمة' }
                },
                {
                    id: 'hijrah',
                    title: 'الهجرة المباركة من مكة إلى المدينة',
                    subtitle: 'تأسيس التاريخ الإسلامي وبناء مجتمع الأنصار',
                    details: [
                        'بعد اشتداد البلاء، هاجر المصطفى ﷺ مع رفيقه الصديق سالكاً طريقاً جغرافياً غير مطروق حاشدة بالمعجزات.',
                        'آوى غار ثور المبارك الرفيقين وتعميت عيون الطلب الكافرة تحت خيوط العنكبوت ورقابة الإله العظيم.',
                        'الوصول ليثرب التي صار اسمها (المدينة المنورة)، حيث بنى مسجده الشريف وعقد وثيقة المؤاخاة والدستور العادل.'
                    ],
                    coords: { top: '65%', right: '40%' },
                    stats: { 'طول المسار': 'حوالي ٤٥٠ كم ذروي', 'الرائد والدليل': 'عبدالله بن أريقط (ليثي أمانة)', 'المعلم التاريخي': 'ثنيات الوداع وزهاء قباء' }
                },
                {
                    id: 'makkah_conquest',
                    title: 'فتح مكة العظيم (يوم المرحمة)',
                    subtitle: 'جاء الحق وزهق الباطل إن الباطل كان زهوقا',
                    details: [
                        'دخلت الفيالق النبوية مكة بطمأنينة ووقار مطأطئي الرؤوس شكراً وعشية لم تغرق قطرة دم بغير قتال.',
                        'تحطيم كافة النصب والأصنام حول الكعبة المنيرة وإعلان صفحة الحكيم المصالح: (اذهبوا فأنتم الطلقاء).',
                        'أعظم نصر نفسي وأخلاقي رسخ عظمة الإسلام وسماحته التامة ودخول قبائل الجزيرة أفواجاً في كنف الدين.'
                    ],
                    coords: { top: '85%', right: '25%' },
                    stats: { 'السنة': '٢٠ رمضان ٨ هـ', 'عدد المسلمين': '١٠,٠٠٠ مقاتل طليعة', 'العاقبة التاريخية': 'اكتمال خضوع لسان العرب للتوحيد الكلي' }
                }
            ]
        },
        caliphs: {
            title: 'بنيان الخلافة الرشيدة: مواطئ الأئمة وأعاصير الفتن الباطلة',
            mapLabel: 'حقبة البناء الداخلي والامتداد المتزن لعدالة الإسلام',
            nodes: [
                {
                    id: 'abu_bakr',
                    title: 'أبو بكر الصديق (رضي الله عنه)',
                    subtitle: 'مثبت الدين وحامي حمى الملة بمشارق الحزم',
                    details: [
                        'تولى عقب رحيل النبي ﷺ، ووجه جيش أسامة بن زيد للشام برغم فداحة الخطب وقسوة المدينة الوجيعة.',
                        'واجه حروب الردة بحزم كالفولاذ محققاً التماسك المالي وباسطاً راية الإسلام لأطراف اليمامة والبحرين.',
                        'أرسى مشروع العمر الأعم: البدء بجمع صحف القرآن الكريم في مصحف واحد بإشراف زيد بن ثابت العبقري.'
                    ],
                    coords: { top: '20%', right: '30%' },
                    stats: { 'عهد الخلافة': '١١ هـ - ١٣ هـ', 'أهم المنجزات': 'جمع القرآن الكريم ومجابهة ردة مسيلمة وطليحة', 'الوفاة': 'بالمدينة ودفن بجوار الحبيب ﷺ' }
                },
                {
                    id: 'umar',
                    title: 'عمر بن الخطاب (الفاروق رضي الله عنه)',
                    subtitle: 'مهندس الإدارة العادلة وفاتح بيت المقدس الشريف',
                    details: [
                        'دشن العصر التنظيمي الإمبراطوري المهول، فأنشأ الدواوين (بيت المال، العطاء، الجند) وصاغ التاريخ الهجري.',
                        'سار ماشياً لاستلام مفاتيح بيت المقدس وكتب (العهدة العمرية) كأعظم ميثاق للتعايش الديني للمسيحيين والأحرار.',
                        'اتسعت في عهده رقعة العدل المأهولة بشكل إعجازي لتسقط إمبراطوريات عاتية بفضل تقواه وعدله المأثور.'
                    ],
                    coords: { top: '45%', right: '45%' },
                    stats: { 'عهد الخلافة': '١٣ هـ - ٢٣ هـ', 'اللقب': 'أمير المؤمنين والفاروق', 'أهم الإنجازات': 'فتح القدس والعراق ومصر والشام و وضع القضاء المتصل' }
                },
                {
                    id: 'uthman',
                    title: 'عثمان بن عفان (ذي النورين رضي الله عنه)',
                    subtitle: 'جامع الكلمة وناشر المصحف الإمام في الأمصار',
                    details: [
                        'شهد النصف الأول من عهده امتداداً جغرافياً بحرياً غير مسبوق، وأنشأ أول أسطول حربي دافع عن سواحل العرب.',
                        'أعظم مآثره الخالدة: نسخ القرآن الكريم وصياغته برسم إمام واحد (الرسم العثماني) وتوزيعه لإجهاض خلاف الألسن.',
                        'وسّع الحرم المكي الشريف وحرم المسجد النبوي وبذل جُل ثروته لشراء الآبار وتجهيز الجيوش المحتاجة.'
                    ],
                    coords: { top: '70%', right: '20%' },
                    stats: { 'عهد الخلافة': '٢٣ هـ - ٣٥ هـ', 'اللقب': 'ذو النورين لزواجه ابنتي النبي', 'أهم الإنجازات': 'جمع القرآن برسم موحد، فتح أذربيجان وسواحل البحر المتوسط' }
                },
                {
                    id: 'ali',
                    title: 'علي بن أبي طالب (كرم الله وجهه)',
                    subtitle: 'باب مدينة العلم وفارس البلاغة والأنفة الإيمانية',
                    details: [
                        'بايعه الصحابة الكرام في ظروف وعرة حاشدة بالفتن، فنقل مقر الخلافة للكوفة بالعراق لتسهيل جند الأطراف.',
                        'اشتهر بحكمته الشاهقة وسلك مسالك القضاء الصلبة كعدل ساطع، ورفض التنازل عن مبادئ الحق حيال مطامع الإقطاعيين.',
                        'أسس مدرسة النحو واللغة بإرشاد أبي الأسود الدؤلي لحفظ سحنة اللسان العربي وحمايته من اللحن والعجمة.'
                    ],
                    coords: { top: '90%', right: '40%' },
                    stats: { 'عهد الخلافة': '٣٥ هـ - ٤٠ هـ', 'المستقر الجديد': 'الكوفة (العراق)', 'أهم الإثر': 'إرساء فقه القضاء والنهج النحوي البليغ ومجابهة الخوارج' }
                }
            ]
        },
        conquests: {
            title: 'مشاهد التحرير: مواقع وجغرافيا الفتوحات الكبرى',
            mapLabel: 'خرائط السير واندحار حاميات الروم والفرس الكافرة وكسر قيود الشعوب',
            nodes: [
                {
                    id: 'yarmouk',
                    title: 'معركة اليرموك (زلزال الروم)',
                    subtitle: 'عبقرية خالد بن الوليد الحربية',
                    details: [
                        'التقت جموع المسلمين بجيوش الروم الجرارة على ضفاف نهر اليرموك الصخري في مأثرة تاريخية من أعظم معارك الأرض.',
                        'استخدم البطل خالد بن الوليد تكتيك الكراديس وتقسيمات الخيل الخفيفة المباغتة لشل حركات الجوز الشديد للروم.',
                        'الانتصار الحاسم طوى وإلى الأبد الوجود البيزنطي في الشام ومهد لفتح القدس وتأمين الخاصرة الشامية.'
                    ],
                    coords: { top: '25%', right: '35%' },
                    stats: { 'السنة': '١٥ هـ (٦٣٦ م)', 'الموقع': 'حوض نهر اليرموك (الحدود الاردنية السورية)', 'القادة': 'خالد بن الوليد وأبو عبيدة عامر بن الجراح' }
                },
                {
                    id: 'qadisiyyah',
                    title: 'معركة القادسية (بوابة الشرق)',
                    subtitle: 'زوال عرش كسرى ونهاية إمبراطورية الفرس',
                    details: [
                        'واجه جيش المسلمين كتائب الفرس المدججة بالدروع والفيلة الضخمة بقيادة رستم الغاضب في قلب العراق.',
                        'ثبت المسلمون لثلاثة أيام عصيبة (أيام الأرماث والسمور والهرير) ببطولات فردية تهز القلوب الساغرة.',
                        'مقتل رستم وانهيار حاميات كسرى أدى لفتح المدائن العاصمة العظيمة وسقوط الملوك وفتح المشرق بالكلية.'
                    ],
                    coords: { top: '50%', right: '20%' },
                    stats: { 'السنة': '١٥ هـ (٦٣٦ م)', 'الموقع': 'القادسية (جنوب غرب الكوفة والعراق)', 'القادة': 'سعد بن أبي وقاص البطل المجاهد' }
                },
                {
                    id: 'egypt_opening',
                    title: 'فتح مصر والأمان للأقباط',
                    subtitle: 'إنكم ستفتحون أرضاً يذكر فيها القيراط',
                    details: [
                        'سار الداهية عمرو بن العاص بجيش ممتد محاصراً حصن بابليون الشاهق لشهور طويلة حتى تداعى طغيان رفاق هركليون.',
                        'أعطى البطل الأمان المطلق لنصارى مصر المحرومين من رعاية حقوقهم وصان كنائسهم ورخص الجزية المفروضة كسباً لودهم.',
                        'تأسيس مدينة (الفسطاط) العريقة وتطهير ميناء الإسكندرية لتصبح مصر معقلاً وقاطرة حضارية هائلة للمسلمين.'
                    ],
                    coords: { top: '75%', right: '45%' },
                    stats: { 'السنة': '٢٠ هـ (٦٤١ م)', 'أهم المعالم المفتتحة': 'حصن بابليون والإسكندرية', 'القادة': 'عمرو بن العاص والزبير بن العوام المدد العظيم' }
                }
            ]
        },
        poets: {
            title: 'شرفة الفصاحة: عمالقة ديوان العرب وحماة سحر الكلام',
            mapLabel: 'ديوان الشعراء وسير عمالقة النبر والروائع اللفظية',
            nodes: [
                {
                    id: 'imru',
                    title: 'امرؤ القيس (الملك الضليل)',
                    subtitle: 'صاحب أم المعلقات وأستاذ الوصف الشعري الكوني',
                    details: [
                        'من قبيلة كندة، كان أميراً مترفاً طرد للتيه لطلب ثأر أبيه قائلاً مقولته الخالدة: (اليوم خمر وغدًا أمر).',
                        'يُعد المبتكر الأول لمصطلحات النسيب والتشبيب والوقوف على الأطلال وسحب معاني الشغف للأشعار والمحافل.',
                        'معلقته هي الأكثر صيتاً وبلاغة وتصويراً لوقائع البادية والليل الفسيح الوجل كأمواج البحر المتأرجحة.'
                    ],
                    coords: { top: '20%', right: '15%' },
                    stats: { 'الكنية': 'الملك الضليل وحندج', 'أبرز الروائع': 'قِفَا نَبْكِ مِنْ ذِكْرَى حَبِيبٍ ومَنْزِلِ', 'عاش في': 'نجد وثغور قبائل طيء والبيزنطة' },
                    poetry: {
                        verses: [
                            'قِفَا نَبْكِ مِنْ ذِكْرَى حَبِيبٍ ومَنْزِلِ ** بِسِقْطِ اللِّوَى بَيْنَ الدَّخُولِ فَحَوْمَلِ',
                            'فَتُوضِحَ فَالمِقْراةِ لَمْ يَعْفُ رَسْمُها ** لِمَا نَسَجَتْهَا مِنْ جَنُوبٍ وشَمْأَلِ',
                            'وَلَيْلٍ كَمَوْجِ البَحْرِ أَرْخَى سُدُولَهُ ** عَلَيَّ بِأَنْوَاعِ الهُمُومِ لِيَبْتَلِي'
                        ],
                        author: 'امرؤ القيس'
                    }
                },
                {
                    id: 'antara',
                    title: 'عنترة بن شداد العبسي',
                    subtitle: 'فارس الشجاعة ورمز عزة الفروسية وبهاء العفة والنبل',
                    details: [
                        'فارس عبس العتيد وهجين السحنة الذي تمكن بسمو أخلاقه وعلو ساعده في الحرب من لجم فم الطبقة الأرستقراطية الكافلة له.',
                        'عاش قصة حب عفيفة نبيلة قاصداً (عبلة) مغنياً في ساحات الفروسية بمثابة مثال يوازن السيف والخمار الصائن.',
                        'نالت معلقته الشامخة صيتاً كبيراً لجمعه بين دقة وصف وطيس الحروب المشتعلة وبين الغزل الحالم شديد العذوبة والوقار.'
                    ],
                    coords: { top: '48%', right: '35%' },
                    stats: { 'العصر': 'الجاهلي - نجد الحجازية', 'أبرز الروائع': 'هَلْ غَادَرَ الشُّعَرَاءُ مِنْ مُتَرَدَّمِ', 'خصاله الأخلاقية': 'غض البصر حيال جارة الطائفة والصدق وقت الشدة' },
                    poetry: {
                        verses: [
                            'وَلَقَدْ ذَكَرْتُكِ وَالرِّمَاحُ نَوَاهِلٌ ** مِنِّي وَبِيضُ الْهِنْدِ تَقْطُرُ مِنْ دَمِي',
                            'فَوَدَدْتُ تَقْبِيلَ السُّيُوفِ لأَنَّهَا ** لَمَعَتْ كَبَارِقِ ثَغْرِكِ الْمُتَبَسِّمِ',
                            'وَأَغُضُّ طَرْفِي مَا عَفَتْ لِي جَارَتِي ** حَتَّى يُوَارِي جَارَتِي مَأْوَاهَا'
                        ],
                        author: 'عنترة بن شداد'
                    }
                },
                {
                    id: 'hassan',
                    title: 'حسان بن ثابت (شاعر الرسول)',
                    subtitle: 'مُنافح الرسالة الإسلامية والمدافع عن الوحي الأقدس بكلماته',
                    details: [
                        'عاش ستين سنة في الجاهلية مادحاً لملوك الغساسنة، ثم ستين في الإسلام يذبّ ملوحات الكفر عن رسول الإنسانية.',
                        'لقّبه النبي ﷺ وأثنى عليه حامداً صنيعه و واعداً إياه بروح القدس يسدده ما دام ينافح عن حياض الدين الأبرار.',
                        'كانت قصائده بمثابة قذائف لغوية تضرب هيبة الكفار بمكة والمنكرين لسمات وحجج البعثة العظيمة الشاردة.'
                    ],
                    coords: { top: '75%', right: '20%' },
                    stats: { 'اللقب': 'شاعر الرسول وصاحب المنبر الشريف', 'القبيلة': 'الخزرج الأزدية بالمدينة', 'أبرز روائعه': 'عَدِمْنا خَيْلَنا إنْ لَمْ تَرَوْها ** تُثِيرُ النَّقْعَ مَوْعِدُها كَداءُ' },
                    poetry: {
                        verses: [
                            'وَأَحسَنُ مِنكَ لَم تَرَ قَطُّ عيني ** وَأَجمَلُ مِنكَ لَم تَلِدِ النِساءُ',
                            'خُلِقتَ مُبَرَّءً مِن كُلِّ عيبٍ ** كَأَنَّكَ قَد خُلِقتَ كَما تَشاءُ',
                            'فَإِنَّ أَبي وَوالِدَهُ وَعِرضي ** لِعِرضِ مُحَمَّدٍ مِنكُم وِقاءُ'
                        ],
                        author: 'حسان بن ثابت رضي الله عنه'
                    }
                },
                {
                    id: 'mutanabbi',
                    title: 'أبو الطيب المتنبي',
                    subtitle: 'شاغل الناس ومالئ الدنيا وقبيلة الشعر في رجل واحد',
                    details: [
                        'وُلد في الكوفة وهو أعظم شعراء العرب مكانة وحكمة ودراية بكوامن النفس وطموحها وجبروتها الساخر.',
                        'عاصر كافور الإخشيدي والحمداني سيف الدولة بحلب كاشفاً النقاب عن طاقة الحكمة وبطاقة المجد وعزة النفس الفياضة.',
                        'أبياته سارت أمثالاً مأثورة في العفة، الطموح، الفراسة، الحيرة الفلسفية، وفهم آليات مكر الحياة وتقلبات المجد.'
                    ],
                    coords: { top: '92%', right: '45%' },
                    stats: { 'العصر': 'عباسي - الكوفة وبغداد وحلب', 'أبرز النوادر': 'الخيل والليل والبيداء تعرفني', 'أهم خصاله': 'شدة الأنفة، الاعتزاز بالعروبة وكبر النفس الممتد بالتاريخ' },
                    poetry: {
                        verses: [
                            'عَلى قَدْرِ أَهْلِ العَزْمِ تَأْتِي العَزَائِمُ ** وَتَأْتِي عَلَى قَدْرِ الكِرَامِ المَكَارِمُ',
                            'وَتَعْظُمُ فِي عَيْنِ الصَّغِيرِ صِغَارُهَا ** وَتَصْغُرُ فِي عَيْنِ العَظِيمِ العَظَائِمُ',
                            'أَنَا الذي نَظَرَ الأَعْمَى إلى أَدَبِي ** وَأَسْمَعَتْ كَلِمَاتِي مَنْ بِهِ صَمَمُ'
                        ],
                        author: 'أبو الطيب المتنبي'
                    }
                }
            ]
        }
    };

    const activeEraData = eraVisualContent[selectedEra];
    const activeSubItem = activeEraData.nodes.find(n => n.id === activeSubItemId) || activeEraData.nodes[0];

    const currentEraMeta = erasInfo.find(e => e.id === selectedEra)!;
    const EraIcon = currentEraMeta.icon;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col h-full overflow-y-auto custom-scroll  no-scrollbar font-sans bg-transparent"
        >
            <div className="pt-4 w-full z-20 relative px-2 mb-2">
                <UnifiedHeader title="حوادث الأيام" subtitle="تاريخ الأمجاد" icon={<Sparkles className="w-5 h-5"/>} color="var(--theme-accent)" />
            </div>

            {/* Ambient atmospheric decorations fitting for premium Arabic design */}
            <div className="absolute inset-0 pointer-events-none z-0">
                <div className="absolute top-0 right-0 w-[80dvw] h-[40dvh] bg-gradient-to-b from-[var(--theme-accent)]/5 to-transparent blur-[80px]" />
                <div className="absolute bottom-0 left-[-10dvw] w-[100dvw] h-[30dvh] bg-[var(--theme-accent,rgba(16,185,129,0.03))] blur-[100px] rounded-full" />
            </div>

            {/* Embedded Header that scrolls with the content */}
            

            {/* Era Tabs Horizontal Slide Selector - Ideal for touch with visual hints */}
            <div className="shrink-0 w-full bg-gray-50 dark:bg-zinc-900 border-b border-[var(--card-border)] py-3.5 px-4 overflow-x-auto no-scrollbar scroll-smooth flex gap-3 relative z-10" dir="rtl">
                {erasInfo.map((era) => {
                    const isSelected = selectedEra === era.id;
                    const IconComponent = era.icon;
                    return (
                        <button
                            key={era.id}
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(10);
                                setSelectedEra(era.id);
                                // Default first subitem of the newly selected era
                                const nextEraData = eraVisualContent[era.id];
                                if (nextEraData && nextEraData.nodes.length > 0) {
                                    setActiveSubItemId(nextEraData.nodes[0].id);
                                }
                            }}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl transition-all duration-300 whitespace-nowrap border text-xs font-black relative overflow-hidden active:scale-95 cursor-pointer ${
                                isSelected 
                                ? 'bg-gradient-to-[var(--theme-accent)]/5 bg-[var(--theme-accent)]/10 text-[var(--card-text)] border-[var(--theme-accent)]/30 shadow-md shadow-[var(--theme-accent)]/5' 
                                : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]'
                            }`}
                        >
                            <IconComponent className={`w-3.5 h-3.5 ${isSelected ? 'text-[var(--theme-accent)]' : 'text-[var(--card-text-muted)]'}`} />
                            <span className="font-amiri text-sm">{era.name}</span>
                            {isSelected && (
                                <motion.span 
                                    layoutId="eraActiveBar"
                                    className="absolute bottom-0 inset-x-0 h-0.5 bg-[var(--theme-accent)]" 
                                />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Main Interactive Map & Scrollable Content Layout */}
            <div className="flex-1 pb-36 relative z-10 w-full max-w-md mx-auto px-4" dir="rtl">
                
                {/* Era Intro Card */}
                <motion.div 
                    key={`header-${selectedEra}`}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className={`mt-4 p-5 rounded-3xl bg-gradient-to-b ${currentEraMeta.color} border ${currentEraMeta.borderColor} relative overflow-hidden  shadow-lg`}
                >
                    <div className="absolute top-0 left-0 p-5 opacity-5 pointer-events-none">
                        <EraIcon size={120} className="text-[var(--card-text)]" />
                    </div>
                    <div className="flex items-center gap-2.5 mb-2 font-sans">
                        <div className="w-6.5 h-6.5 rounded-lg bg-[var(--theme-accent)]/10 flex items-center justify-center border border-[var(--theme-accent)]/25 text-[var(--theme-accent)]">
                            <History className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[10px] font-black text-[var(--theme-accent)] uppercase tracking-wider">{currentEraMeta.period}</span>
                    </div>
                    <h2 className="text-xl font-black font-amiri text-[var(--card-text)] leading-tight mb-2">حقبة {currentEraMeta.name}</h2>
                    <p className="text-xs text-[var(--card-text-muted)] leading-relaxed font-semibold">{currentEraMeta.desc}</p>
                </motion.div>

                {/* VISUAL FEED - Continuous scrolling cards */}
                <div className="mt-6 space-y-8">
                    <div className="flex items-center justify-between mb-4 px-1">
                        <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--theme-accent)] animate-ping" />
                            <h3 className="text-xs font-black text-[var(--card-text-muted)] tracking-wide font-sans">{activeEraData.title}</h3>
                        </div>
                    </div>

                    {activeEraData.nodes.map((node, index) => {
                        return (
                            <motion.div
                                key={`node-${selectedEra}-${node.id}`}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1, duration: 0.4 }}
                                className="space-y-4"
                            >
                                {/* Summary Narrative Details Card */}
                                <div className="p-6 rounded-[32px] bg-[var(--card-bg)] border border-[var(--card-border)] relative overflow-hidden shadow-xl hover:shadow-2xl transition-shadow duration-300">
                                    
                                    {/* Ambient glowing accent */}
                                    <div 
                                        className="absolute -left-12 -top-12 w-32 h-32 rounded-full blur-[40px] opacity-10 pointer-events-none"
                                        style={{ background: activeAccentColor }}
                                    />
                                    
                                    <div className="absolute top-0 right-0 p-6 opacity-[0.03] pointer-events-none">
                                        <History className="w-32 h-32 text-[var(--card-text)]" />
                                    </div>

                                    <div className="flex items-center justify-between mb-4 relative z-10">
                                        <span className="text-[10px] font-black text-[var(--theme-accent)] uppercase tracking-wider font-sans bg-[var(--theme-accent)]/5 px-3 py-1.5 rounded-full border border-[var(--theme-accent)]/10">
                                            المشهد {toArabicNumerals(index + 1)}
                                        </span>
                                        <h4 className="text-[11px] font-black text-[var(--card-text-muted)]">{node.subtitle}</h4>
                                    </div>

                                    <h3 className="text-2xl font-black font-amiri text-[var(--card-text)] mt-2 border-b border-[var(--card-border)] pb-4 relative z-10 drop-shadow-sm">
                                        {node.title}
                                    </h3>

                                    {/* Detailed narratives as timeline bullets */}
                                    <div className="space-y-5 pt-5 relative z-10">
                                        {node.details.map((detail, dIdx) => (
                                            <div key={dIdx} className="flex gap-4 items-start text-right">
                                                <div className="w-1.5 h-1.5 rounded-full bg-[var(--theme-accent)] mt-2 shadow-[0_0_8px_rgba(212,175,55,0.6)]" />
                                                <p className="text-sm text-gray-600 dark:text-zinc-400 leading-loose font-amiri md:text-base">
                                                    {detail}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Metric/Parameters Card */}
                                {node.stats && (
                                    <div className="p-5 rounded-[24px] bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md border border-[var(--card-border)] relative overflow-hidden shadow-lg space-y-4 mx-2">
                                        <h4 className="text-[10px] font-black text-[var(--card-text-muted)] uppercase tracking-widest font-sans flex items-center gap-2">
                                            <Globe className="w-4 h-4 text-[var(--theme-accent)]" />
                                            معلومات وإحداثيات
                                        </h4>
                                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                                            {Object.entries(node.stats).map(([key, val]) => (
                                                <div key={key} className="bg-[var(--card-bg)] border border-[var(--card-border)] p-3.5 rounded-2xl flex flex-col items-start text-right">
                                                    <span className="text-[9px] text-[var(--card-text-muted)] font-black mb-1.5">{key}</span>
                                                    <span className="text-xs font-black font-amiri text-[var(--card-text)] leading-relaxed">{val}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* POETRY / RECIPROCAL CARD */}
                                {node.poetry && (
                                    <div className="p-6 rounded-[32px] bg-gradient-to-[var(--theme-accent)]/5 bg-[var(--theme-accent)]/5 border border-[var(--theme-accent)]/20 relative overflow-hidden shadow-xl text-center mx-2 mt-2">
                                        <div className="flex flex-col items-center gap-3 mb-5">
                                            <div className="w-10 h-10 rounded-full bg-[var(--theme-accent)]/10 flex items-center justify-center text-[var(--theme-accent)] border border-[var(--theme-accent)]/20 shadow-inner">
                                                <Volume2 className="w-5 h-5 animate-pulse" />
                                            </div>
                                            <div>
                                                <span className="text-[9px] font-black text-[var(--theme-accent)] tracking-[0.25em] uppercase font-sans">روائع البيان</span>
                                                <h4 className="text-sm font-black font-amiri text-gray-600 dark:text-zinc-400 leading-none mt-1.5">لشاعره: {node.poetry.author}</h4>
                                            </div>
                                        </div>

                                        {/* Parchment container */}
                                        <div className="py-6 px-4 md:px-8 rounded-2xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border border-[var(--theme-accent)]/10 text-center font-amiri text-lg md:text-xl leading-loose tracking-wide font-normal relative shadow-sm">
                                            {/* Traditional Arabic ornamental corners */}
                                            <div className="absolute top-3 right-3 text-[var(--theme-accent)]/40 text-sm font-sans">✦</div>
                                            <div className="absolute bottom-3 left-3 text-[var(--theme-accent)]/40 text-sm font-sans">✦</div>
                                            
                                            <div className="space-y-5">
                                                {node.poetry.verses.map((verse, vIdx) => {
                                                    const sides = verse.split(' ** ');
                                                    return (
                                                        <div key={vIdx} className="flex gap-4 justify-center items-center">
                                                            <div className="text-[var(--card-text)] font-bold flex-1 text-left">
                                                                {sides[0]}
                                                            </div>
                                                            {sides[1] && (
                                                                <>
                                                                    <div className="w-2 h-2 rounded-full bg-[var(--theme-accent)]/30 shrink-0" />
                                                                    <div className="text-[var(--theme-accent)] text-right flex-1 italic drop-shadow-sm">
                                                                        {sides[1]}
                                                                    </div>
                                                                </>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        );
                    })}
                </div>

                {/* Continuous Aesthetic Branding Footer */}
                <div className="py-16 text-center flex flex-col items-center select-none font-sans">
                    <div className="w-[1px] h-10 bg-gradient-to-b from-[var(--theme-accent)]/20 to-transparent mb-6" />
                    <div className="space-y-1">
                        <h4 className="text-xs font-black font-amiri text-[var(--card-text-muted)] tracking-widest">آجــر ✦ مفاخر التراث العربي</h4>
                        <p className="text-[8px] font-black text-[var(--card-text-muted)] uppercase tracking-[0.3em] font-sans">Ajar faith & cultural workspace</p>
                    </div>
                </div>

            </div>
        </motion.div>
    );
};

export default ArabChroniclesTab;
