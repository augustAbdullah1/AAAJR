import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    BookOpen, Star, Info, ArrowRight, Sparkles, Search, Bookmark, 
    Volume2, VolumeX, Trophy, CheckCircle2, Share2, Heart, 
    Layers, BookCheck, Flame, Compass, ChevronRight, RefreshCw, Eye, X
} from 'lucide-react';
import { UnifiedHeader } from '../ui/UnifiedHeader';
import BackButton from '../ui/BackButton';
import TiltCard from '../ui/TiltCard';
import { FinderSearch } from '../ui/FinderSearch';
import { useTranslation, useNumberFormatter, toArabicNumerals } from '../../translations';
import { M3_SPRINGS } from '../../utils/m3Motion';
import type { Settings } from '../../types';

interface Prophet {
    id: string;
    order: number;
    name: string;
    title: string;
    isUlulAzm?: boolean;
    brief: string;
    fullBiography: string[];
    miracles: string[];
    lessons: string[];
    quranVerses?: { text: string; surah: string }[];
}

const PROPHETS_DATA: Prophet[] = [
    {
        id: 'muhammad',
        order: 1,
        name: 'محمد ﷺ',
        title: 'خاتم الأنبياء والمرسلين وحبيب الرحمن',
        isUlulAzm: true,
        brief: 'أرسله الله للناس كافة بشيراً ونذيراً، وهو سيد ولد آدم وخاتم النبيين والمرسلين.',
        fullBiography: [
            'ولد النبي محمد ﷺ في مكة المكرمة عام الفيل (570 م). نشأ يتيماً حيث توفي والده عبدالله قبل ولادته، وتوفيت أمه آمنة بنت وهب وهو في السادسة من عمره.',
            'كفله جده عبدالمطلب ثم عمه أبو طالب. عمل في رعاية الغنم ثم في التجارة، واشتهر بالصدق والأمانة حتى لُقب بـ "الصادق الأمين".',
            'نزل عليه الوحي في غار حراء وهو في الأربعين من عمره بآيات "اقرأ باسم ربك الذي خلق"، وبدأت الدعوة الإسلامية سراً ثم جهراً، وواجه أذى شديداً من قريش وصبر حتى أذن الله بالهجرة.',
            'هاجر إلى المدينة المنورة (يثرب) عام 622 م، وهناك أسس الدولة الإسلامية وآخى بين المهاجرين والأنصار، وخاض الفتوحات والغزوات المباركة لنشر العدل والتوحيد.',
            'توفي ﷺ في المدينة المنورة في ربيع الأول من العام 11 هـ، بعد أن أتم تبليغ الرسالة وأدى الأمانة وأكمل الله به الدين وأخرج البشرية من الظلمات إلى النور.'
        ],
        miracles: [
            'القرآن الكريم (المعجزة الخالدة إلى قيام الساعة)',
            'رحلة الإسراء والمعراج إلى سدرة المنتهى',
            'انشقاق القمر لقوم قريش',
            'نبع الماء المبارك من بين أصابه الشريفة',
            'حنين جذع النخلة لفرقه وشوقه لرسول الله',
            'إخبار بالغيبيات والمستقبليات التي تحققت'
        ],
        lessons: [
            'الصدق والأمانة والوفاء بالعهود في كل الأحوال',
            'الصبر والمثابرة واليقين بنصر الله عند الاشتداد',
            'الرحمة المهداة والتسامح حتى مع الأعداء والمعتدين',
            'أهمية التوكل على الله رب العالمين مع الأخذ بكامل الأسباب'
        ],
        quranVerses: [
            { text: 'وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِّلْعَالَمِينَ', surah: 'سورة الأنبياء - الآية 107' },
            { text: 'مَّا كَانَ مُحَمَّدٌ أَبَا أَحَدٍ مِّن رِّجَالِكُمْ وَلَٰكِن رَّسُولَ اللَّهِ وَخَاتَمَ النَّبِيِّينَ', surah: 'سورة الأحزاب - الآية 40' }
        ]
    },
    {
        id: 'adam',
        order: 2,
        name: 'آدم عليه السلام',
        title: 'أبو البشر وأول الأنبياء',
        isUlulAzm: false,
        brief: 'أول إنسان خلقه الله عز وجل بيده وخليفته في الأرض، وأسجد له ملائكته.',
        fullBiography: [
            'خلق الله آدم عليه السلام من قبضة قبضها من جميع الأرض، فجاء بنوه على قدر الأرض. ونفخ فيه من روحه، وأمر الملائكة بالسجود له تكريماً وتعظيماً، فسجدوا أجمعون إلا إبليس أبى واستكبر وكان من الكافرين.',
            'علمه الله عز وجل أسماء كل شيء وفضله بالعلم على الملائكة، ثم أسكنه الجنة وزوجه حواء ليتسكن إليها وأباح لهما كل ثمار الجنة إلا شجرة واحدة نهاهما عن الأكل منها.',
            'وسوس لهما الشيطان فأكلا من الشجرة فنوديا من ربهما وطُردا من الجنة ليُهبطا إلى الأرض لتبدأ رحلة الخلافة وعمارة الأرض.',
            'فتلقى آدم من ربه كلمات فتاب عليه إنه هو التواب الرحيم، وعاش يعبد الله ويُعلم أبناءه التوحيد ويحذرهم من الشرك ووساوس إبليس.'
        ],
        miracles: [
            'خلقه الله عز وجل بيده المباركة من طين',
            'تعليم الله له أسماء كل الكائنات والموجودات',
            'سجود جميع الملائكة الكرام له إكراماً'
        ],
        lessons: [
            'التوبة الصادقة والإنابة السريعة تمحو الذنب',
            'الحذر الدائم من مكائد ووساوس الشيطان',
            'تكريم الله للآدميين بالعلم والعقل والعمارة'
        ],
        quranVerses: [
            { text: 'وَعَلَّمَ آدَمَ الْأَسْمَاءَ كُلَّهَا ثُمَّ عَرَضَهُمْ عَلَى الْمَلَائِكَةِ', surah: 'سورة البقرة - الآية 31' }
        ]
    },
    {
        id: 'idris',
        order: 3,
        name: 'إدريس عليه السلام',
        title: 'أول من خط بالقلم وحاط الثياب',
        isUlulAzm: false,
        brief: 'نبي صديق رفعه الله مكاناً علياً، وهو أول من كتب بالقلم وغزل الثياب.',
        fullBiography: [
            'إدريس عليه السلام من أوائل الأنبياء بعد آدم وشيث، ودعا قومه في بابل ومصر إلى التوحيد وحسن الخُلق والزهد في الفانيات.',
            'هو أول من خط بالقلم وكتب العلم، وأول من خاط الثياب ولبسها وكان الناس قبله يلبسون الجلود.',
            'أنزل الله عليه صحفاً وأتاه حكمة وعاطفة نبوية جليلة، وكان كثير التسبيح والعبادة والصبر.',
            'أثنى الله عليه في القرآن الكريم ورفعه مكاناً علياً في السماء مع الملائكة والأنبياء.'
        ],
        miracles: [
            'رفعه الله عز وجل مكاناً علياً في السماء',
            'إلهامه بابتكار الكتابة بالقلم وعلم الحساب والنجوم'
        ],
        lessons: [
            'فضل طلب العلم والكتابة والصناعة النافعة',
            'العمل الحلال والكسب من عرق الجبين',
            'الرفعة والدرجات العالية بالصبر والعبادة'
        ],
        quranVerses: [
            { text: 'وَاذْكُرْ فِي الْكِتَابِ إِدْرِيسَ ۚ إِنَّهُ كَانَ صِدِّيقًا نَّبِيًّا * وَرَفَعْنَاهُ مَكَانًا عَلِيًّا', surah: 'سورة مريم - الآيات 56-57' }
        ]
    },
    {
        id: 'nuh',
        order: 4,
        name: 'نوح عليه السلام',
        title: 'شيخ الأنبياء وأول رسل أولي العزم',
        isUlulAzm: true,
        brief: 'دعا قومه ألف سنة إلا خمسين عاماً، ونجاه الله والمؤمنين بالسفينة المباركة.',
        fullBiography: [
            'أرسل الله نوحاً عليه السلام إلى قومه بعد أن ظهر الشرك وعبدوا أصناماً (وداً وسواعاً ويغوث ويعوق ونسراً).',
            'ظل يدعوهم ليلاً ونهاراً وسراً وجهاراً طيلة 950 سنة، فما آمن معه إلا قليل، وقابلوا دعوته بالسخرية والإيذاء والاتهام بالضلال.',
            'أمر الله نوحاً بصنع السفينة المباركة على الجفاف، فكانوا يمرون عليه ويسخرون منه، حتى جاء أمر الله وفار التنور وأنزل الله المطر والطفان العظيم.',
            'حمل نوح في السفينة من كل زوجين اثنين ومن آمن معه، ونجاهم الله وغرق الكافرون ومنهم ابنه الذي أبى وصعد إلى الجبل.',
            'استقرت السفينة على الجودي وأمر الله الأرض أن تبتلع ماءها والسماء أن تقلع، وبدأت الحياة البشرية الجديدة مع العباد المؤمنين.'
        ],
        miracles: [
            'بناء الفلك العظيم بأمر الله ووحيه',
            'نجاة السفينة وسط أمواج كالجبال وطوفان عم الكرة الأرضية'
        ],
        lessons: [
            'الصبر المذهل واليقين بنصر الله وعدم اليأس',
            'نسب القرابة لا ينفع بدون الإيمان والصلاح (قصة ابنه)',
            'شكر نعم الله والإنابة إليه في كل محنة'
        ],
        quranVerses: [
            { text: 'وَلَقَدْ أَرْسَلْنَا نُوحًا إِلَىٰ قَوْمِهِ فَلَبِثَ فِيهِمْ أَلْفَ سَنَةٍ إِلَّا خَمْسِينَ عَامًا', surah: 'سورة العنكبوت - الآية 14' }
        ]
    },
    {
        id: 'hud',
        order: 5,
        name: 'هود عليه السلام',
        title: 'نبي قوم عاد الأقوياء',
        isUlulAzm: false,
        brief: 'أُرسل إلى قوم عاد الذين بنوا إرم ذات العماد وأهلكهم الله بالريح الصرصر.',
        fullBiography: [
            'أرسل الله هوداً عليه السلام إلى قوم عاد بالأحقاف (جنوب الجزيرة العربية)، وكانوا أقوياء الجثث وبناة مصانع وقصور جبارين.',
            'دعاهم إلى عبادة الله وحده وترك عبادة الأصنام وعدم الاغترار بقوتهم العسكرية والبدنية.',
            'كذبوه واتهموه بالسفاهة والكذب، فأرسل الله عليهم الريح الصرصر العاتية سخرها عليهم سبع ليال وثمانية أيام حسوماً فتركتهم كأعجاز نخل خاوية.',
            'نجى الله هوداً والذين آمنوا معه برحمة منه وحفظهم من العذاب الأليم.'
        ],
        miracles: [
            'نجاته ومن معه وسط الريح الصرصر الهادمة لأجسام عاد الجبارة',
            'تداعي قوة عاد العسكرية أمام قدرة الله التامة'
        ],
        lessons: [
            'القوة والمال لا تحمي من بأس الله تعالى',
            'التواضع والشكر لله على النعم والتمكين',
            'اللين والحلم في النصيحة'
        ],
        quranVerses: [
            { text: 'وَإِلَىٰ عَادٍ أَخَاهُمْ هُودًا ۗ قَالَ يَا قَوْمِ اعْبُدُوا اللَّهَ مَا لَكُم مِّنْ إِلَٰهٍ غَيْرُهُ', surah: 'سورة هود - الآية 50' }
        ]
    },
    {
        id: 'salih',
        order: 6,
        name: 'صالح عليه السلام',
        title: 'نبي قوم ثمود ومعجزة الناقة',
        isUlulAzm: false,
        brief: 'أُرسل إلى ثمود الذين ينحتون الجبال بيوتاً، وأخرج الله لهم الناقة العظيمة معجزة.',
        fullBiography: [
            'بعث الله صالحاً عليه السلام إلى ثمود في الحجر (مدائن صالح)، وكانوا ينحتون من الجبال بيوتاً فارهين آمنين.',
            'طالبوه بمعجزة مادية خارقة، فطلبوا إخراج ناقة عشراء من الصخرة، فدعا الله فأخرج لهم الناقة بمعجزة باهرة.',
            'أمرهم أن يتركوا الناقة تأكل في أرض الله ولها شرب يوم ولهم شرب يوم معلوم، وحذرهم من مساسها بسوء.',
            'عقر الشقيُّ (قدار بن سالف) الناقة مع قومه وتحدوا صالحاً بالعذاب، فأخذتهم الصيحة في ديارهم جاثمين ونُجي صالح والمؤمنون.'
        ],
        miracles: [
            'خروج الناقة العظيمة المباركة من قلب الصخرة الصلدة',
            'شرب الناقة ماء البئر كفافة في يومها وإعطاؤها اللبن الموفور لأهل المدينة'
        ],
        lessons: [
            'احترام آيات الله وعدم الاستهتار بالنعم والإنذارات',
            'شؤم المعصية والموافقة على الباطل (عقر الناقة)',
            'عاقبة الاعتداء والتكبر'
        ],
        quranVerses: [
            { text: 'وَإِلَىٰ ثَمُودَ أَخَاهُمْ صَالِحًا ۚ قَالَ يَا قَوْمِ اعْبُدُوا اللَّهَ مَا لَكُم مِّنْ إِلَٰهٍ غَيْرُهُ', surah: 'سورة الأعراف - الآية 73' }
        ]
    },
    {
        id: 'ibrahim',
        order: 7,
        name: 'إبراهيم عليه السلام',
        title: 'خليل الرحمن وأبو الأنبياء',
        isUlulAzm: true,
        brief: 'باني الكعبة المشرفة مع إسماعيل، والمنجي من نار النمرود، وأبو الأنبياء.',
        fullBiography: [
            'ولد إبراهيم عليه السلام في بابل وواجه قومه ووالده آزر بالمنطق والحجة العقلية في بطلان الكواكب والأصنام.',
            'حطم أصنام القوم وجعل الكأس للكبير، فألقوه في النار العظيمة بقرار من الملك النمرود، فأمر الله النار: "يا نار كوني برداً وسلماً على إبراهيم".',
            'هاجر مع زوجته سارة ولحق به لوط، وأمره الله بترك هاجر وطفلها إسماعيل في وادي مكة القفر، وفجر الله زمزم برحمته.',
            'رأى في المنام ذبح ابنه إسماعيل فامتثل الأب والابن لأمر الله، وفداه الله ببح ذبح عظيم، ثم بنيا القواعد من البيت الحرام (الكعبة).',
            'رزقه الله بإسحاق وإسماعيل وجعل في ذريته النبوة والكتاب، وهو القدوة المعظمة في كل الشرائع.'
        ],
        miracles: [
            'نجاته من نار النمرود المتقدة وتحولها إلى برد وسلام',
            'إنباع ماء زمزم المبارك تحت قدمي طفله إسماعيل',
            'الفداء العظيم بالكبش من السماء عند ذبح إسماعيل'
        ],
        lessons: [
            'الإخلاص والتسليم التام لأوامر الله عز وجل',
            'استخدام العقل والحكمة والمحاججة الحسنة',
            'بر الوالدين وحُسن الأدب معهم حتى عند الاختلاف'
        ],
        quranVerses: [
            { text: 'وَاتَّخَذَ اللَّهُ إِبْرَاهِيمَ خَلِيلًا', surah: 'سورة النساء - الآية 125' },
            { text: 'قُلْنَا يَا نَارُ كُونِي بَرْدًا وَسَلَامًا عَلَىٰ إِبْرَاهِيمَ', surah: 'سورة الأنبياء - الآية 69' }
        ]
    },
    {
        id: 'lut',
        order: 8,
        name: 'لوط عليه السلام',
        title: 'نبي الله في سدوم',
        isUlulAzm: false,
        brief: 'ابن أخ إبراهيم عليه السلام، حارب الفاحشة المنكرة وأهلك الله قومه العاصين.',
        fullBiography: [
            'آمن لوط بإبراهيم عليه السلام وهاجر معه، ثم بعثه الله نبيناً إلى أهل سدوم في غور الأردن.',
            'كان قومه يأتون الفاحشة والمنكر الذي لم يسبقهم به أحد من العالمين، وينقطعون السبل ويأتون في ناديهم المنكر.',
            'نصحهم ووعظهم وحذرهم من بأس الله، فردوا بالتهديد بإخراجه وأهله من القرية لأنهم "ناس يتطهرون".',
            'جاءت رسل الله من الملائكة (جبريل وميكائيل) وأمروه بالخروج بأهله ليلاً دون أن يلتفت أحد، وتم إهلاك المدينة بجعل عليها سافلها وأمطر عليهم حجارة من سجيل.'
        ],
        miracles: [
            'طمس أعين المعتدين عندما حاولوا اقتحام داره على الملائكة',
            'نجاته مع ابنتيه برحمة الله وعقوبة القوم المفسدين'
        ],
        lessons: [
            'الثبات على الطهارة والعفاف وسط الفساد',
            'عاقبة الشذوذ والانتهاك الفطري والأخلاقي',
            'عدم الركون إلى الظالمين والمنحرفين'
        ],
        quranVerses: [
            { text: 'وَلُوطًا إِذْ قَالَ لِقَوْمِهِ أَتَأْتُونَ الْفَاحِشَةَ مَا سَبَقَكُم بِهَا مِنْ أَحَدٍ مِّنَ الْعَالَمِينَ', surah: 'سورة الأعراف - الآية 80' }
        ]
    },
    {
        id: 'ismail',
        order: 9,
        name: 'إسماعيل عليه السلام',
        title: 'الذبيح الصابر وأبو العرب المستعربة',
        isUlulAzm: false,
        brief: 'ابن إبراهيم البكر، الذبيح الصابر وباني البيت الحرام مع والده.',
        fullBiography: [
            'ولد إسماعيل عليه السلام لأمه هاجر، وأخذه إبراهيم وهو طفل صغير إلى وادي مكة غير ذي زرع امتثالاً لأمر الله.',
            'سعت أمه هاجر بين الصفا والمروة بحثاً عن الماء فأنبع الله ماء زمزم تحت قدمي إسماعيل، واستقرت قبيلة جرهم هناك.',
            'عندما بلغ السعي مع أبيه، رأى إبراهيم في المنام أنه يذبحه، فقال إسماعيل بيقين: "يا أبت افعل ما تؤمر ستجدني إن شاء الله من الصابرين".',
            'وفداه الله ببح ذبح عظيم، وشاركا معاً في رفع قواعد الكعبة المشرفة ودعوا: "ربنا تقبل منا إنك أنت السميع العليم".',
            'كان صادق الوعد ونبياً مرضياً وأثنى الله عليه بالصبر والصلاة والزكاة.'
        ],
        miracles: [
            'نبع زمزم المبارك تحت قدميه الشريفتين',
            'الفداء بالكبش العظيم واستجابة أمره للذبح بدون تردد'
        ],
        lessons: [
            'البر المطلق بالوالدين والتسليم الكامل لقضاء الله',
            'صدق الوعد والمحافظة على الصلاة والأخلاق',
            'بركة الطاعة العاجلة والمثمرة'
        ],
        quranVerses: [
            { text: 'وَاذْكُرْ فِي الْكِتَابِ إِسْمَاعِيلَ ۚ إِنَّهُ كَانَ صَادِقَ الْوَعْدِ وَكَانَ رَسُولًا نَّبِيًّا', surah: 'سورة مريم - الآية 54' }
        ]
    },
    {
        id: 'ishaq',
        order: 10,
        name: 'إسحاق عليه السلام',
        title: 'بشرى الملائكة ونبي الله الصالح',
        isUlulAzm: false,
        brief: 'ابن إبراهيم وسارة، أتيحت به البشرى من الملائكة وهو نبي مبارك وأبو يعقوب.',
        fullBiography: [
            'بشرت الملائكة إبراهيم وزوجته سارة بإسحاق ومن وراء إسحاق يعقوب، وكانت سارة عجوزاً عقوفاً وإبراهيم كبيراً، فتعجبت وأكدت الملائكة قدرة الله.',
            'نشأ إسحاق عليه السلام صالحاً مباركاً ونبياً مكرماً، وكان يعبد الله ويأمر بالخير والعدل والتوحيد.',
            'باركه الله وجعل من ذريته أنبياء ورسلاً كُثر في بني إسرائيل.'
        ],
        miracles: [
            'الولادة المعجزة من أم عجوز عقيم وأب شيخ كبير',
            'البركة والنبوة الخالدة في ذريته'
        ],
        lessons: [
            'قدرة الله لا تحدها قوانين الطبيعة والأسباب',
            'الفرح بفضل الله واستبشار العبد الصالح',
            'استمرار الخير والبركة في البيوت الصالحة'
        ],
        quranVerses: [
            { text: 'وَبَشَّرْنَاهُ بِإِسْحَاقَ نَبِيًّا مِّنَ الصَّالِحِينَ', surah: 'سورة الصافات - الآية 112' }
        ]
    },
    {
        id: 'yaqub',
        order: 11,
        name: 'يعقوب عليه السلام (إسرائيل)',
        title: 'نبي الله الصابر على فقداء ولديه',
        isUlulAzm: false,
        brief: 'والد يوسف عليه السلام، ضرب أروع الأمثلة في الصبر الجميل والتوكل.',
        fullBiography: [
            'يعقوب ابن إسحاق بن إبراهيم عليه السلام، ويُعرف بـ "إسرائيل" وإليه ينتمي بنو إسرائيل.',
            'رزقه الله بـ 12 ولداً، وكان يحب يوسف وأخاه بنيامين حبّاً خاصاً لما أنس فيهما من الصلاح والنبوة.',
            'حسده إخوته وألقوه في الجب وجاؤوا على قميصه بدم كذب، فحزن يعقوب حزناً شديداً وقال: "فصبر جميل والله المستعان على ما تصفون".',
            'ابضت عيناده من الحزن فهو كظيم، ولم ييأس قط من روح الله، حتى رد الله عليه يوسف وبنيامين وألقى القميص على وجهه فارتد بصيراً.'
        ],
        miracles: [
            'ارتداد بصره شفاءً بمجرد إلقاء قميص يوسف على وجهه',
            'إدراكه ريح يوسف من مسافات شاسعة قبل وصول البشير'
        ],
        lessons: [
            'الصبر الجميل الذي لا شكوى فيه إلا لله',
            'اليقين التام وعدم اليأس من فرج الله ورحمته',
            'الحذر والمساواة للعدل وتجنب الغيرة بين الأبناء'
        ],
        quranVerses: [
            { text: 'قَالَ إِنَّمَا أَشْكُو بَثِّي وَحُزْنِي إِلَى اللَّهِ وَأَعْلَمُ مِنَ اللَّهِ مَا لَا تَعْلَمُونَ', surah: 'سورة يوسف - الآية 86' }
        ]
    },
    {
        id: 'yusuf',
        order: 12,
        name: 'يوسف عليه السلام',
        title: 'الصديق العزيز وأحسن القصص',
        isUlulAzm: false,
        brief: 'أُلقي في البئر وسُجن مظلوماً، ثم صار عزيز مصر ومفسر الأحلام.',
        fullBiography: [
            'رأى في صغره كوكباً وشحساً وسجود 11 كوكباً والشمس والقمر له، فحسده إخوته وألقوه في الجب وشراءه عزيز مصر.',
            'تراودته امرأة العزيز عن نفسه فاعتصم بالله وقال "معاذ الله"، ودخل السجن بضع سنين مظلوماً مبرأً.',
            'فسر رؤيا الملك في سنوات الخصب والقحط بعبقرية وحكمة، فأخرجه الملك وجعله على خزائن الأرض عزيزاً لمصر.',
            'جاءه إخوته يطلبون المؤن فعرفهم وهم له منكرون، وسامحهم قائلاً: "لا تثريب عليكم اليوم يغفر الله لكم"، وخروا له سجداً وتحققت الرؤيا.'
        ],
        miracles: [
            'تعبير الأحلام والرؤى بصدق وإلهام رباني',
            'قميصه الذي رد بصر أبيه يعقوب عليه السلام'
        ],
        lessons: [
            'العفة التامة ومخافة الله عند قوة الفتنة',
            'العفو والصفح عند القدرة عن من ظلمك',
            'التدبير والنزاهة وحسن إدارة الأزمات والموارد'
        ],
        quranVerses: [
            { text: 'نَحْنُ نَقُصُّ عَلَيْكَ أَحْسَنَ الْقَصَصِ بِمَا أَوْحَيْنَا إِلَيْكَ هَٰذَا الْقُرْآنَ', surah: 'سورة يوسف - الآية 3' }
        ]
    },
    {
        id: 'ayyub',
        order: 13,
        name: 'أيوب عليه السلام',
        title: 'رمز الصبر العظيم والابتلاء',
        isUlulAzm: false,
        brief: 'ابتلاه الله بمرض شديد وفقد المال والأهل سنوات طويلة فصبر فكشف الله ضره.',
        fullBiography: [
            'كان أيوب عليه السلام ذا مال جليل وأهل وكثرة نعم، فابتلاه الله بذهاب ماله وموت أولاده ومرض في جسده طال سنوات عديدة.',
            'هجره الناس إلا زوجته الوفية الصابرة التي كانت تخدمه وتكسب القوت، وكان هو دائماً ذاكراً شاكراً صابراً.',
            'نادى ربه بقلب خاشع: "أني مسني الضر وأنت أرحم الراحمين"، فأمره الله أن يركض برجله فتفجر نبع بارد اغتسل وشرب منه فبرئ جسده.',
            'رد الله عليه أهله ومثله معهم ورحمة منه وذكرا للعباد الصابرين.'
        ],
        miracles: [
            'الشفاء التام والسريع بركض الرجل ونبع الماء الشافي'
        ],
        lessons: [
            'الصبر المضرب به المثل في البلاء والشدائد',
            'النعمة ليست دليل رضا والبلاء ليس دليل غضب',
            'وفاء الزوجة الصالحة في وقت الشدة'
        ],
        quranVerses: [
            { text: 'وَأَيُّوبَ إِذْ نَادَىٰ رَبَّهُ أَنِّي مَسَّنِيَ الضُّرُّ وَأَنتَ أَرْحَمُ الرَّاحِمِينَ', surah: 'سورة الأنبياء - الآية 83' }
        ]
    },
    {
        id: 'musa',
        order: 14,
        name: 'موسى عليه السلام',
        title: 'كليم الله وأحد أولي العزم',
        isUlulAzm: true,
        brief: 'كليم الله الذي واجه فرعون بالمعجزات الباهرة وانشق له البحر بنصر الله.',
        fullBiography: [
            'ولد موسى في مصر في عام يقتل فيه فرعون الذكور، فأوحى الله لأمه أن تضعه في التابوت وتلقيه في النيل فتربى في بيت فرعون نفسه.',
            'خرج إلى مدين بعد قتل القبطي خطأ، وتزوج ابنة الشريف وعمل عنده ثماني حجج، ثم كلمه الله عند الطور بالوادي المقدس طوى.',
            'أُرسل مع أخيه هارون إلى فرعون بالآيات والمعجزات (العصا واليد البيضاء)، وأبطل سحر سحرة فرعون الذين آمنوا وسجدوا لله.',
            'خرج ببني إسرائيل وتبعهم فرعون وجنوده، فضرب البحر بعصاه فانطلق فكان كل فرق كالطود العظيم، ونجى الله موسى وغرق فرعون.',
            'أنزل الله عليه التوراة في ألواح وصبر على تعنت بني إسرائيل في التيه.'
        ],
        miracles: [
            'العصا التي تتحول إلى ثعبان مبين وتلقف السحر',
            'اليد البيضاء تخرج تلمع من غير سوء',
            'انفلاق البحر العظيم وطرق يابسة بين أمواجه'
        ],
        lessons: [
            'الشجاعة في مواجهة الطغاة واسترداد الحقوق',
            'تدبير الله العجيب وحفظه لأوليائه (تربيته بدُار فرعون)',
            'الاعتماد على كلام الله والالتزام بشرعه'
        ],
        quranVerses: [
            { text: 'وَكَلَّمَ اللَّهُ مُوسَىٰ تَكْلِيمًا', surah: 'سورة النساء - الآية 164' },
            { text: 'فَأَوْحَيْنَا إِلَىٰ مُوسَىٰ أَنِ اضْرِب بِّعَصَاكَ الْبَحْرَ ۖ فَانفَلَقَ فَكَانَ كُلُّ فِرْقٍ كَالطَّوْدِ الْعَظِيمِ', surah: 'سورة الشعراء - الآية 63' }
        ]
    },
    {
        id: 'sulaiman',
        order: 15,
        name: 'سليمان عليه السلام',
        title: 'الملك النبي وعالم لغة الطير والجن',
        isUlulAzm: false,
        brief: 'سخر الله له الريح والجن وفهمه لغة الطير والحيوانات وأتاه ملكاً لا ينبغي لأحد.',
        fullBiography: [
            'ورث سليمان داوود عليهما السلام في النبوة والملك والحكمة، ودعا ربه: "هب لي ملكاً لا ينبغي لأحد من بعدي".',
            'سخر الله له الريح تجري بأمره غدوها شهر ورواحها شهر، وسخر له الشياطين والجن يعملون له ما يشاء من محاريب وتماثيل وجفان كالجواب.',
            'علم لغة النمل والطير، وتبسم ضاحكاً من قول النملة، وتفقد الطير وبعث بالهدد إلى بلقيس ملكة سبأ فأسلمت معه لله رب العالمين.',
            'توفي وهو متكئ على عصاه والجن يعملون بين يديه لا يعلمون بموته حتى أكلت دابة الأرض منسأته.'
        ],
        miracles: [
            'تسخير الريح والجن والشياطين بأمره',
            'فهم لغة الطيور والحشرات والحيوانات',
            'إحضار عرش بلقيس في طرفة عين'
        ],
        lessons: [
            'الملك والمال وسيلة لشكر الله وخدمة الحق',
            'التواضع التام أمام نعم الله العظيمة',
            'الفطنة والعدل في القضاء والحكم'
        ],
        quranVerses: [
            { text: 'وَفَهَّمْنَاهَا سُلَيْمَانَ ۚ وَكُلًّا آتَيْنَا حُكْمًا وَعِلْمًا', surah: 'سورة الأنبياء - الآية 79' }
        ]
    },
    {
        id: 'yunus',
        order: 16,
        name: 'يونس عليه السلام (ذو النون)',
        title: 'صاحب الحوت المسبح في الظلمات',
        isUlulAzm: false,
        brief: 'التقمه الحوت فسبح الله في بطنه فنجاه الله وآمن قومه جميعاً.',
        fullBiography: [
            'أرسل الله يونس عليه السلام إلى أهل نينوى بالعراق، فدعاهم فكذبوه، فخرج مغاضباً قبل أن يأذن الله له.',
            'ركب سفينة في البحر، فهاج الموج واقترعوا لإلقاء أحدهم لتخفيف الحمولة فوقعت القرعة عليه ثلاثاً، فأُلقي في البحر فالتقمه الحوت.',
            'في ظلمات بطن الحوت والبحر والليل، نادى: "لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ".',
            'استجاب الله له ولفظه الحوت على الشاطئ وأنبت عليه شجرة من يقطين، وعاد لقومه فوجدهم آمنوا جميعاً ورفع الله عنهم العذاب.'
        ],
        miracles: [
            'البقاء حياً في بطن الحوت العظيم بأمر الله',
            'إيمان جميع قومه (مائة ألف أو يزيدون) ورفع العذاب عنهم'
        ],
        lessons: [
            'دعاء ذي النون منجٍ من كل كرب وغم',
            'عدم الاستعجال والتعجل في الدعوة بدون إذن الله',
            'التسبيح والاعتراف بالذنب سبب الفرج العاجل'
        ],
        quranVerses: [
            { text: 'فَنَادَىٰ فِي الظُّلُمَاتِ أَن لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ', surah: 'سورة الأنبياء - الآية 87' }
        ]
    },
    {
        id: 'isa',
        order: 17,
        name: 'عيسى عليه السلام',
        title: 'روح الله وكلمته وأحد أولي العزم',
        isUlulAzm: true,
        brief: 'ولد من غير أب بمعجزة إلهية، تكلم في المهد وأبرأ الأكمه والأبرص وأحيى الموتى بإذن الله.',
        fullBiography: [
            'ولد من مريم العذراء الصديقة دون أب بقدرة الله الكونية ("كن فيكون")، وتكلم صبياً في المهد ليبرئ أمه الشريفة.',
            'أنزل الله عليه الإنجيل وأيده بمعجزات باهرة: يخلق من الطين كجهة الطير فينفخ فيه فيكون طيراً بإذن الله، ويبرئ الأكمه والأبرص ويحيي الموتى بإذن الله.',
            'دعا بني إسرائيل للتوراة والحق ومبشراً برسول يأتي من بعده اسمه أحمد (محمد ﷺ).',
            'تآمر الكهنة لقتله فرفعه الله إليه وشُبه لهم رجلاً آخر، وسينزل في آخر الزمان ليحكم بالشريعة والعدل.'
        ],
        miracles: [
            'الولادة المعجزة بدون أب والتكلم في المهد صبياً',
            'إحياء الموتى وإبراء الأكمه والأبرص بإذن الله',
            'إنزال مائدة من السماء حافلة بالخيرات'
        ],
        lessons: [
            'قدرة الله المطلقة فوق الأسباب المادية',
            'الزهد والرحمة والرفق بالضعفاء والمساكين',
            'التوحيد الخالص لله وحده لا شريك له'
        ],
        quranVerses: [
            { text: 'إِنَّمَا الْمَسِيحُ عِيسَى ابْنُ مَرْيَمَ رَسُولُ اللَّهِ وَكَلِمَتُهُ أَلْقَاهَا إِلَىٰ مَرْيَمَ وَرُوحٌ مِّنْهُ', surah: 'سورة النساء - الآية 171' }
        ]
    }
];

// Interactive Quiz Questions
const PROPHETS_QUIZ_QUESTIONS = [
    {
        q: 'من هو النبي الذي سُخرت له الريح وعُلِّم لغة الطير والجن؟',
        options: ['سليمان عليه السلام', 'داوود عليه السلام', 'موسى عليه السلام', 'إبراهيم عليه السلام'],
        answer: 0
    },
    {
        q: 'ما هي معجزة نبي الله صالح عليه السلام التي أخرجها الله لقومه؟',
        options: ['الناقة العظيمة', 'العصا واليد البيضاء', 'السفينة المباركة', 'إحياء الموتى'],
        answer: 0
    },
    {
        q: 'من هو النبي الذي لُقب بـ "كليم الله"؟',
        options: ['موسى عليه السلام', 'عيسى عليه السلام', 'إبراهيم عليه السلام', 'نوح عليه السلام'],
        answer: 0
    },
    {
        q: 'ما هو الدعاء الخالد الذي نادى به يونس عليه السلام في بطن الحوت؟',
        options: ['لا إله إلا أنت سبحانك إني كنت من الظالمين', 'حسبنا الله ونعم الوكيل', 'رب إني لما أنزلت إلي من خير فقير', 'رب اشرح لي صدري'],
        answer: 0
    },
    {
        q: 'كم عدد أنبياء "أولي العزم" المذكورين بالقرآن الكريم؟',
        options: ['5 أنبياء', '3 أنبياء', '7 أنبياء', '12 نبي'],
        answer: 0
    }
];

interface ProphetsTabProps {
  onBack: () => void;
  settings: Settings;
}

export const ProphetsTab: React.FC<ProphetsTabProps> = ({ onBack, settings }) => {
  const isEnglish = settings?.language === 'en';
  const formatNumber = useNumberFormatter(settings);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'ulul_azm' | 'bookmarks' | 'quiz'>('all');
  const [selectedProphet, setSelectedProphet] = useState<Prophet | null>(null);
  const [readProphetIds, setReadProphetIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('prophets_read_ids_v1');
      return saved ? JSON.parse(saved) : ['muhammad'];
    } catch {
      return ['muhammad'];
    }
  });
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('prophets_bookmarks_v1');
      return saved ? JSON.parse(saved) : ['muhammad', 'nuh'];
    } catch {
      return ['muhammad', 'nuh'];
    }
  });

  const [activeDetailTab, setActiveDetailTab] = useState<'bio' | 'miracles' | 'lessons' | 'verses'>('bio');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('prophets_bookmarks_v1', JSON.stringify(bookmarks));
      localStorage.setItem('prophets_read_ids_v1', JSON.stringify(readProphetIds));
    } catch (e) {
      console.error(e);
    }
  }, [bookmarks, readProphetIds]);

  // Speech Synthesis for Story Reading
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2800);
  };

  const toggleBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if ('vibrate' in navigator) navigator.vibrate(10);
    setBookmarks(prev => {
      const exists = prev.includes(id);
      const updated = exists ? prev.filter(b => b !== id) : [...prev, id];
      showToast(exists ? (isEnglish ? 'Removed from saved stories' : 'تمت الإزالة من المحفوظات') : (isEnglish ? 'Saved to bookmarks ⭐' : 'تم الحفظ في المفضلة ⭐'));
      return updated;
    });
  };

  const toggleReadStatus = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if ('vibrate' in navigator) navigator.vibrate(10);
    setReadProphetIds(prev => {
      const exists = prev.includes(id);
      const updated = exists ? prev.filter(b => b !== id) : [...prev, id];
      showToast(exists ? (isEnglish ? 'Marked as unread' : 'تم تعيين القصة كغير مقروءة') : (isEnglish ? 'Marked as read ✨' : 'تم تسجيل قراءة القصة بنجاح ✨'));
      return updated;
    });
  };

  const handleSpeech = (text: string) => {
    if (!('speechSynthesis' in window)) {
      showToast(isEnglish ? 'Speech synthesis not supported' : 'خاصية القراءة الصوتية غير مدعومة في متصفحك');
      return;
    }

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.9;
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  const copyStoryLessons = (prophet: Prophet) => {
    const textToCopy = `✨ قصص الأنبياء - ${prophet.name} (${prophet.title})\n\n💡 أبرز الدروس والعبر:\n` +
      prophet.lessons.map(l => `• ${l}`).join('\n') + `\n\nتطبيق آجر 💚`;
    
    navigator.clipboard.writeText(textToCopy);
    if ('vibrate' in navigator) navigator.vibrate(10);
    showToast(isEnglish ? 'Lessons copied to clipboard' : 'تم نسخ الدروس والعبر بنجاح!');
  };

  // Filter Prophets
  const filteredProphets = useMemo(() => {
    return PROPHETS_DATA.filter(p => {
      const matchesCat = 
        selectedCategory === 'all' ? true :
        selectedCategory === 'ulul_azm' ? p.isUlulAzm :
        selectedCategory === 'bookmarks' ? bookmarks.includes(p.id) :
        true;
      
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch = !q || 
        p.name.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.brief.toLowerCase().includes(q) ||
        p.miracles.some(m => m.toLowerCase().includes(q));

      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, bookmarks, searchQuery]);

  const handleQuizAnswer = (optIndex: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optIndex);

    const currentQ = PROPHETS_QUIZ_QUESTIONS[quizIndex];
    if (optIndex === currentQ.answer) {
      setQuizScore(prev => prev + 1);
      if ('vibrate' in navigator) navigator.vibrate(20);
    } else {
      if ('vibrate' in navigator) navigator.vibrate([10, 50, 10]);
    }
  };

  const nextQuizQuestion = () => {
    if (quizIndex < PROPHETS_QUIZ_QUESTIONS.length - 1) {
      setQuizIndex(prev => prev + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
    }
  };

  const resetQuiz = () => {
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  const featuredProphet = PROPHETS_DATA[0]; // Prophet Muhammad ﷺ

  return (
    <div 
      className="flex flex-col min-h-screen pb-36 pt-2 px-3.5 sm:px-6 max-w-4xl mx-auto w-full select-none bg-[#f8fafd] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] font-sans transition-colors relative" 
      dir={isEnglish ? 'ltr' : 'rtl'}
    >
      
      {/* 🌟 1. GOOGLE MATERIAL 3 TOP APP BAR */}
      <header className="w-full flex items-center justify-between gap-3 pt-2 pb-2">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (selectedProphet) {
                setSelectedProphet(null);
              } else {
                onBack();
              }
            }}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-[#f0f4f9] hover:bg-[#e4ecf7] dark:bg-[#1e1f24] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer active:scale-95 border border-slate-200/60 dark:border-white/[0.04] shadow-2xs"
            aria-label="Back"
          >
            <ArrowRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
          </button>
          
          <div className="flex flex-col text-start">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1f1f1f] dark:text-[#e3e3e3]">
                {selectedProphet ? selectedProphet.name : (isEnglish ? 'Stories of the Prophets' : 'قصص الأنبياء والمرسلين')}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                {toArabicNumerals(PROPHETS_DATA.length)} {isEnglish ? 'Prophets' : 'نبي ورسول'}
              </span>
            </div>
            <p className="text-xs font-medium text-[#747775] dark:text-[#8e918f] mt-0.5">
              {isEnglish ? 'Authentic biographies, miracles, and timeless lessons' : 'سير عطرة، معجزات باهرة، ودروس وعِبر إيمانية خالدة'}
            </p>
          </div>
        </div>

        {/* Saved stories counter */}
        {bookmarks.length > 0 && !selectedProphet && (
          <button
            onClick={() => {
              if ('vibrate' in navigator) navigator.vibrate(8);
              setSelectedCategory(prev => prev === 'bookmarks' ? 'all' : 'bookmarks');
            }}
            className={`h-9 px-3.5 rounded-full font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs border ${
              selectedCategory === 'bookmarks'
                ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] border-transparent'
                : 'bg-[#f0f4f9] dark:bg-[#1e1f24] text-[#444746] dark:text-[#c4c7c5] border-slate-200/60 dark:border-white/[0.04]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${selectedCategory === 'bookmarks' ? 'fill-current' : ''}`} />
            <span>{toArabicNumerals(bookmarks.length)}</span>
          </button>
        )}
      </header>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[300] bg-[#1f1f1f]/95 dark:bg-white/95 text-white dark:text-[#1f1f1f] px-4 py-2 rounded-full shadow-2xl text-xs font-bold flex items-center gap-2 border border-white/20 dark:border-black/10 backdrop-blur-md"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN VIEW: EITHER STORY DETAIL, QUIZ, OR CATALOG */}
      <AnimatePresence mode="wait">
        {selectedProphet ? (
          /* 🌟 2. DETAIL STORY READER VIEW (MATERIAL 3) */
          <motion.div
            key="prophet-detail-view"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={M3_SPRINGS.expressiveSpatial}
            className="space-y-4 pt-1"
          >
            {/* Header Card with Audio Controls */}
            <div className="p-5 sm:p-6 rounded-[28px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs text-start space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                    #{toArabicNumerals(selectedProphet.order)}
                  </span>
                  {selectedProphet.isUlulAzm && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                      {isEnglish ? 'Ulul Azm' : 'أولو العزم من الرسل ✨'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleSpeech(selectedProphet.fullBiography.join(' '))}
                    className={`h-9 px-3.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs ${
                      isPlayingAudio
                        ? 'bg-[#0b57d0] text-white animate-pulse'
                        : 'bg-[#e8f0fe] dark:bg-[#004a77]/40 text-[#0b57d0] dark:text-[#a8c7fa]'
                    }`}
                  >
                    {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{isPlayingAudio ? (isEnglish ? 'Stop' : 'إيقاف') : (isEnglish ? 'Listen' : 'استمع للقصة')}</span>
                  </button>

                  <button
                    onClick={() => copyStoryLessons(selectedProphet)}
                    className="p-2 rounded-full text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    title={isEnglish ? 'Share Lessons' : 'مشاركة الدروس'}
                  >
                    <Share2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => toggleBookmark(selectedProphet.id)}
                    className={`p-2 rounded-full transition-colors cursor-pointer ${
                      bookmarks.includes(selectedProphet.id) ? 'text-amber-500 bg-amber-500/15' : 'text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={bookmarks.includes(selectedProphet.id) ? "currentColor" : "none"} />
                  </button>
                </div>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {selectedProphet.name}
                </h2>
                <p className="text-xs font-bold text-[#0b57d0] dark:text-[#a8c7fa] mt-0.5">
                  {selectedProphet.title}
                </p>
                <p className="text-xs text-[#444746] dark:text-[#c4c7c5] font-medium leading-relaxed mt-2">
                  {selectedProphet.brief}
                </p>
              </div>
            </div>

            {/* Segmented Detail Tab Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {[
                { id: 'bio', label: isEnglish ? 'Full Biography' : '📖 السيرة الكاملة' },
                { id: 'miracles', label: `${isEnglish ? 'Miracles' : '✨ المعجزات'} (${toArabicNumerals(selectedProphet.miracles.length)})` },
                { id: 'lessons', label: `${isEnglish ? 'Lessons & Wisdom' : '💡 الدروس والعِبر'} (${toArabicNumerals(selectedProphet.lessons.length)})` },
                { id: 'verses', label: `${isEnglish ? 'Quran Verses' : '📜 الآيات الذكرية'} (${toArabicNumerals(selectedProphet.quranVerses?.length || 0)})` },
              ].map(tab => {
                const isActive = activeDetailTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      if ('vibrate' in navigator) navigator.vibrate(8);
                      setActiveDetailTab(tab.id as any);
                    }}
                    className={`h-9 px-4 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer active:scale-95 ${
                      isActive
                        ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shadow-2xs'
                        : 'bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] border border-slate-200/60 dark:border-white/[0.04]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Full Biography */}
            {activeDetailTab === 'bio' && (
              <div className="space-y-3">
                {selectedProphet.fullBiography.map((paragraph, idx) => (
                  <div 
                    key={idx}
                    className="p-4 sm:p-5 rounded-[22px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] text-start font-amiri text-base sm:text-lg leading-loose text-[#1f1f1f] dark:text-[#e3e3e3]"
                  >
                    {paragraph}
                  </div>
                ))}
              </div>
            )}

            {/* Tab 2: Miracles */}
            {activeDetailTab === 'miracles' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedProphet.miracles.map((miracle, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-[22px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] text-start space-y-1.5 flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff] flex items-center justify-center shrink-0 mt-0.5 font-bold font-mono text-xs">
                      {toArabicNumerals(idx + 1)}
                    </div>
                    <p className="text-xs sm:text-sm font-bold font-amiri text-[#1f1f1f] dark:text-[#e3e3e3] leading-relaxed">
                      {miracle}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Tab 3: Lessons */}
            {activeDetailTab === 'lessons' && (
              <div className="space-y-2.5">
                {selectedProphet.lessons.map((lesson, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-[22px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] text-start flex items-center gap-3"
                  >
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                    <p className="text-xs sm:text-sm font-bold font-amiri text-[#1f1f1f] dark:text-[#e3e3e3] leading-relaxed">
                      {lesson}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Tab 4: Verses */}
            {activeDetailTab === 'verses' && (
              <div className="space-y-3">
                {selectedProphet.quranVerses && selectedProphet.quranVerses.length > 0 ? (
                  selectedProphet.quranVerses.map((v, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-[24px] bg-[#e8f5e9] dark:bg-[#0b2912]/30 border border-[#c8e6c9] dark:border-[#1b5e20]/40 text-center space-y-2"
                    >
                      <p className="font-amiri text-lg sm:text-xl text-[#0b57d0] dark:text-[#a8c7fa] leading-loose">
                        « {v.text} »
                      </p>
                      <span className="text-xs font-bold text-[#747775] dark:text-[#8e918f] block">
                        {v.surah}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-xs text-[#747775] dark:text-[#8e918f] py-8">
                    {isEnglish ? 'Story mentioned in the Holy Quran and Sunnah' : 'ذكر القصة مستنبط من كتاب الله والسنة النبوية الشريفة'}
                  </p>
                )}
              </div>
            )}

            {/* Mark as read button */}
            <div className="pt-2 flex justify-between items-center">
              <button
                onClick={(e) => toggleReadStatus(selectedProphet.id, e)}
                className={`h-10 px-5 rounded-full text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-2xs active:scale-95 ${
                  readProphetIds.includes(selectedProphet.id)
                    ? 'bg-[#10b981] text-white'
                    : 'bg-[#f0f4f9] dark:bg-[#1e1f24] text-[#444746] dark:text-[#c4c7c5] border border-slate-200/60 dark:border-white/[0.04]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{readProphetIds.includes(selectedProphet.id) ? (isEnglish ? 'Read Completed' : 'تمت القراءة') : (isEnglish ? 'Mark as Read' : 'تسجيل القراءة')}</span>
              </button>

              <button
                onClick={() => setSelectedProphet(null)}
                className="h-10 px-5 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] text-xs font-bold cursor-pointer active:scale-95"
              >
                {isEnglish ? 'Back to All Stories' : 'العودة لجميع الأنبياء'}
              </button>
            </div>
          </motion.div>
        ) : selectedCategory === 'quiz' ? (
          /* 🌟 3. PROPHET KNOWLEDGE QUIZ (MATERIAL 3) */
          <motion.div
            key="quiz-view"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={M3_SPRINGS.expressiveSpatial}
            className="p-5 sm:p-7 rounded-[28px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs text-start space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 dark:border-white/[0.04]">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-[14px] bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff] flex items-center justify-center">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-amiri text-[#1f1f1f] dark:text-[#e3e3e3]">
                    {isEnglish ? 'Prophets & Miracles Challenge' : 'تحدي قصص الأنبياء والمعجزات'}
                  </h3>
                  <span className="text-xs text-[#747775] dark:text-[#8e918f]">
                    {isEnglish ? `Question ${quizIndex + 1} of ${PROPHETS_QUIZ_QUESTIONS.length}` : `السؤال ${toArabicNumerals(quizIndex + 1)} من ${toArabicNumerals(PROPHETS_QUIZ_QUESTIONS.length)}`}
                  </span>
                </div>
              </div>

              <span className="px-3 py-1 rounded-full bg-[#e8f0fe] dark:bg-[#004a77]/30 text-xs font-bold text-[#0b57d0] dark:text-[#a8c7fa] font-mono">
                {isEnglish ? 'Score' : 'النقاط'}: {toArabicNumerals(quizScore)}
              </span>
            </div>

            {!quizFinished ? (
              <div className="space-y-4">
                <h4 className="text-base sm:text-lg font-bold font-amiri text-[#1f1f1f] dark:text-[#e3e3e3] leading-relaxed">
                  {PROPHETS_QUIZ_QUESTIONS[quizIndex].q}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PROPHETS_QUIZ_QUESTIONS[quizIndex].options.map((option, idx) => {
                    const isCorrect = idx === PROPHETS_QUIZ_QUESTIONS[quizIndex].answer;
                    const isSelected = selectedOption === idx;
                    
                    let cardClass = 'bg-[#f8fafd] dark:bg-[#131314] border-slate-200/60 dark:border-white/[0.04] text-[#1f1f1f] dark:text-[#e3e3e3]';
                    if (selectedOption !== null) {
                      if (isCorrect) {
                        cardClass = 'bg-[#e8f5e9] dark:bg-[#0b2912] border-[#10b981] text-[#10b981] font-bold';
                      } else if (isSelected) {
                        cardClass = 'bg-[#ffebee] dark:bg-[#3b1219] border-[#f43f5e] text-[#f43f5e]';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={selectedOption !== null}
                        onClick={() => handleQuizAnswer(idx)}
                        className={`p-3.5 rounded-[18px] border text-start text-xs sm:text-sm font-amiri transition-all flex items-center justify-between cursor-pointer active:scale-98 ${cardClass}`}
                      >
                        <span>{option}</span>
                        {selectedOption !== null && isCorrect && <CheckCircle2 className="w-4 h-4 text-[#10b981] shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <button
                    onClick={nextQuizQuestion}
                    className="w-full py-3 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] font-bold text-xs shadow-2xs cursor-pointer active:scale-95"
                  >
                    {quizIndex < PROPHETS_QUIZ_QUESTIONS.length - 1 ? (isEnglish ? 'Next Question ➔' : 'السؤال التالي ➔') : (isEnglish ? 'Show Final Result 🏆' : 'عرض النتيجة النهائية 🏆')}
                  </button>
                )}
              </div>
            ) : (
              <div className="text-center py-6 space-y-3">
                <div className="w-16 h-16 rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center mx-auto">
                  <Trophy className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold font-amiri text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {isEnglish ? 'Well Done! Challenge Completed' : 'أحسنت! أكملت التحدي بنجاح'}
                </h3>
                <p className="text-xs text-[#747775] dark:text-[#8e918f]">
                  {isEnglish ? `You scored ${quizScore} out of ${PROPHETS_QUIZ_QUESTIONS.length}` : `حققت ${toArabicNumerals(quizScore)} إجابة صحيحة من أصل ${toArabicNumerals(PROPHETS_QUIZ_QUESTIONS.length)}`}
                </p>
                <div className="pt-2 flex justify-center gap-2">
                  <button
                    onClick={resetQuiz}
                    className="px-5 py-2.5 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] text-xs font-bold cursor-pointer active:scale-95"
                  >
                    {isEnglish ? 'Try Again 🔄' : 'إعادة التحدي 🔄'}
                  </button>
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className="px-5 py-2.5 rounded-full bg-black/5 dark:bg-white/10 text-xs font-bold cursor-pointer"
                  >
                    {isEnglish ? 'Back to Stories' : 'العودة للقصص'}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          /* 🌟 4. PROPHETS MAIN CATALOG */
          <motion.div
            key="catalog-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {/* 🌟 4.1 HERO FEATURED PROPHET STORY CARD */}
            <motion.div
              layout
              transition={M3_SPRINGS.expressiveSpatial}
              onClick={() => setSelectedProphet(featuredProphet)}
              className="w-full rounded-[28px] p-5 sm:p-6 bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs relative overflow-hidden flex items-center justify-between gap-4 cursor-pointer hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] transition-all text-start"
            >
              <div className="text-start space-y-1.5 z-10 min-w-0 flex-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0b57d0] dark:text-[#a8c7fa] bg-[#c2e7ff] dark:bg-[#004a77] px-2.5 py-0.5 rounded-full inline-block">
                  {isEnglish ? 'Story of the Day' : 'قصة اليوم وسيد المرسلين ﷺ'}
                </span>
                <h2 className="text-xl sm:text-2xl font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {featuredProphet.name}
                </h2>
                <p className="text-xs text-[#444746] dark:text-[#c4c7c5] font-medium leading-relaxed break-words">
                  {featuredProphet.brief}
                </p>
              </div>

              <div className="w-14 h-14 rounded-[20px] bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] flex items-center justify-center shrink-0 shadow-2xs">
                <BookOpen className="w-7 h-7" />
              </div>
            </motion.div>

            {/* 🌟 4.2 UNIFIED SEARCH BAR */}
            <FinderSearch
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={isEnglish ? 'Search by prophet name, title, miracle or lesson...' : 'ابحث باسم النبي، المعجزة، أو العبرة النبوية...'}
              size="sm"
            />

            {/* 🌟 4.3 FILTER CHIPS */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {[
                { id: 'all', label: isEnglish ? 'All Prophets' : 'جميع الأنبياء', count: PROPHETS_DATA.length },
                { id: 'ulul_azm', label: isEnglish ? 'Ulul Azm' : 'أولو العزم (٥)', count: 5 },
                { id: 'bookmarks', label: isEnglish ? 'Favorites' : 'المفضلة', count: bookmarks.length },
                { id: 'quiz', label: isEnglish ? 'Knowledge Quiz' : 'اختبار المعلومات 🏆', count: undefined },
              ].map(tab => {
                const isActive = selectedCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      if ('vibrate' in navigator) navigator.vibrate(8);
                      setSelectedCategory(tab.id as any);
                    }}
                    className={`h-9 px-3.5 rounded-full flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                      isActive
                        ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shadow-2xs'
                        : 'bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] border border-slate-200/60 dark:border-white/[0.04]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.count !== undefined && (
                      <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                        isActive ? 'bg-white/25 text-white dark:text-[#041e49]' : 'bg-black/5 dark:bg-white/10'
                      }`}>
                        {toArabicNumerals(tab.count)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* 🌟 4.4 PROPHETS GRID (M3 TONAL CARDS) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-1">
              <AnimatePresence mode="popLayout">
                {filteredProphets.map(prophet => {
                  const isMuhammad = prophet.id === 'muhammad';
                  const isBookmarked = bookmarks.includes(prophet.id);
                  const isRead = readProphetIds.includes(prophet.id);

                  return (
                    <motion.div
                      key={prophet.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={M3_SPRINGS.expressiveSpatial}
                      onClick={() => {
                        if ('vibrate' in navigator) navigator.vibrate(8);
                        setSelectedProphet(prophet);
                        setActiveDetailTab('bio');
                      }}
                      className={`p-4 sm:p-5 rounded-[24px] bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs flex flex-col justify-between transition-all cursor-pointer text-start space-y-3 ${
                        isMuhammad ? 'sm:col-span-2' : ''
                      }`}
                    >
                      {/* Top: Order & Badges + Bookmark */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                            #{toArabicNumerals(prophet.order)}
                          </span>
                          {prophet.isUlulAzm && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
                              {isEnglish ? 'Ulul Azm' : 'أولو العزم ✨'}
                            </span>
                          )}
                          {isRead && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e8f5e9] dark:bg-[#0b2912] text-[#10b981]">
                              {isEnglish ? 'Read' : 'مقروءة ✓'}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => toggleBookmark(prophet.id, e)}
                          className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                            isBookmarked ? 'text-amber-500 bg-amber-500/15' : 'text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? "currentColor" : "none"} />
                        </button>
                      </div>

                      {/* Middle: Title & Brief */}
                      <div>
                        <h3 className={`font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3] leading-snug ${
                          isMuhammad ? 'text-xl sm:text-2xl text-[#0b57d0] dark:text-[#a8c7fa]' : 'text-base sm:text-lg'
                        }`}>
                          {prophet.name}
                        </h3>
                        <p className="text-xs font-bold text-[#747775] dark:text-[#8e918f] mt-0.5">
                          {prophet.title}
                        </p>
                        <p className="text-xs text-[#444746] dark:text-[#c4c7c5] font-medium mt-1.5 leading-relaxed break-words">
                          {prophet.brief}
                        </p>
                      </div>

                      {/* Bottom: Metadata & Action */}
                      <div className="pt-2 border-t border-slate-200/50 dark:border-white/[0.04] flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 text-[11px] font-amiri text-[#747775] dark:text-[#8e918f]">
                          <span>✨ {toArabicNumerals(prophet.miracles.length)} {isEnglish ? 'miracles' : 'معجزات'}</span>
                          <span>•</span>
                          <span>💡 {toArabicNumerals(prophet.lessons.length)} {isEnglish ? 'lessons' : 'عِبر'}</span>
                        </div>

                        <div className="flex items-center gap-1 text-[#0b57d0] dark:text-[#a8c7fa] font-bold text-xs font-amiri">
                          <span>{isEnglish ? 'Read Story' : 'اقرأ القصة'}</span>
                          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default ProphetsTab;

