
import type { Dhikr, DuaCategory, Profile, Settings, PrayerMethod, WidgetInstance, NameOfAllah, Hadith } from './types';

export const INITIAL_DHIKR_LIST: Dhikr[] = [
    { id: 1, name: 'استغفر الله', arabic: 'استغفر الله', benefit: 'الاستغفار يفتح الأقفال ويشرح البال ويكثر المال ويصلح الحال.' },
    { id: 2, name: 'سبحان الله', arabic: 'سبحان الله', benefit: 'كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن.' },
    { id: 3, name: 'الحمد لله', arabic: 'الحمد لله', benefit: 'أفضل الدعاء الحمد لله، وهي تملأ الميزان.' },
    { id: 4, name: 'الله أكبر', arabic: 'الله أكبر', benefit: 'تكبير الله عز وجل من أحب الكلام إلى الله.' },
    { id: 5, name: 'لا إله إلا الله', arabic: 'لا إله إلا الله', benefit: 'أفضل الذكر لا إله إلا الله، وهي مفتاح الجنة.' },
    { id: 6, name: 'لا حول ولا قوة إلا بالله', arabic: 'لا حول ولا قوة إلا بالله', benefit: 'كنز من كنوز الجنة، وبها تُدفع الهموم والغموم.' },
    { id: 7, name: 'أستغفر الله وأتوب إليه', arabic: 'أستغفر الله وأتوب إليه', benefit: 'التوبة تجب ما قبلها، والاستغفار سبب للرحمة.' },
    { id: 8, name: 'سبحان الله وبحمده', arabic: 'سبحان الله وبحمده', benefit: 'من قالها مائة مرة حطت خطاياه وإن كانت مثل زبد البحر.' },
    { id: 9, name: 'سبحان الله العظيم', arabic: 'سبحان الله العظيم', benefit: 'تعظيم الله باللسان يورث تعظيمه في القلب.' },
    { id: 10, name: 'اللهم صل وسلم على نبينا محمد', arabic: 'اللهم صل وسلم على نبينا محمد', benefit: 'من صلى على النبي صلاة واحدة صلى الله عليه بها عشراً.' },
    { id: 11, name: 'يا حي يا قيوم برحمتك أستغيث', arabic: 'يا حي يا قيوم برحمتك أستغيث', benefit: 'دعاء عظيم لتفريج الكروب والهموم.' },
    { id: 12, name: 'اللهم إنك عفو تحب العفو فاعف عني', arabic: 'اللهم إنك عفو تحب العفو فاعف عني', benefit: 'من أفضل الأدعية للمغفرة والرحمة.' }
];

export const REVELATION_ORDER = [
    96, 68, 73, 74, 1, 111, 81, 87, 92, 89, 93, 94, 103, 100, 108, 102, 107, 109, 105, 113, 114, 112, 53, 80, 97, 91, 85, 95, 106, 101, 75, 104, 77, 50, 90, 86, 54, 38, 7, 72, 36, 25, 35, 19, 20, 56, 26, 27, 28, 17, 10, 11, 12, 15, 6, 37, 31, 34, 39, 40, 41, 42, 43, 44, 45, 46, 51, 88, 18, 16, 71, 14, 21, 23, 32, 52, 67, 69, 70, 78, 79, 82, 84, 30, 29, 83, 2, 8, 3, 33, 60, 4, 99, 57, 47, 13, 55, 76, 65, 98, 59, 110, 24, 22, 63, 58, 49, 66, 64, 61, 62, 48, 5, 9
];

// Start page for each Surah (1-114) in Madani Mushaf
export const SURAH_START_PAGES = [
    0, // Dummy index 0
    1, 2, 50, 77, 106, 128, 151, 177, 187, 208, 221, 235, 249, 255, 262, 267, 282, 293, 305, 312, 
    322, 332, 342, 350, 359, 367, 377, 385, 396, 404, 411, 415, 418, 428, 434, 440, 446, 453, 458, 467, 
    477, 483, 489, 496, 499, 502, 507, 511, 515, 518, 520, 523, 526, 528, 531, 534, 537, 542, 545, 549, 
    551, 553, 554, 556, 558, 560, 562, 564, 566, 568, 570, 572, 574, 575, 577, 578, 580, 582, 583, 585, 
    586, 587, 587, 589, 590, 591, 591, 592, 593, 594, 595, 595, 596, 596, 597, 597, 598, 598, 599, 599, 
    600, 600, 601, 601, 601, 602, 602, 602, 603, 603, 603, 604, 604, 604
];

// Complete 99 Names of Allah
export const ASMA_UL_HUSNA: NameOfAllah[] = [
    { id: 1, arabic: "الله", transliteration: "Allah", meaning: "لفظ الجلالة، الجامع لجميع صفات الكمال." },
    { id: 2, arabic: "الرَّحْمَن", transliteration: "Ar-Rahman", meaning: "المنعم بجلائل النعم، ذو الرحمة الشاملة." },
    { id: 3, arabic: "الرَّحِيم", transliteration: "Ar-Rahim", meaning: "المنعم بدقائق النعم، الرحيم بالمؤمنين." },
    { id: 4, arabic: "الْمَلِك", transliteration: "Al-Malik", meaning: "المتصرف في ملكه كيف يشاء." },
    { id: 5, arabic: "الْقُدُّوس", transliteration: "Al-Quddus", meaning: "المنزه عن كل نقص وعيب." },
    { id: 6, arabic: "السَّلَام", transliteration: "As-Salam", meaning: "الذي سلم من كل عيب، وواهب السلام." },
    { id: 7, arabic: "الْمُؤْمِن", transliteration: "Al-Mu'min", meaning: "المصدق لرسله، والمؤمن لأوليائه من العذاب." },
    { id: 8, arabic: "الْمُهَيْمِن", transliteration: "Al-Muhaymin", meaning: "الرقيب على كل شيء، القائم على خلقه." },
    { id: 9, arabic: "الْعَزِيز", transliteration: "Al-Aziz", meaning: "الغالب الذي لا يُقهر." },
    { id: 10, arabic: "الْجَبَّار", transliteration: "Al-Jabbar", meaning: "الذي يجبر الكسير، ويقهر الجبابرة." },
    { id: 11, arabic: "الْمُتَكَبِّر", transliteration: "Al-Mutakabbir", meaning: "المتفرد بالعظمة والكبرياء." },
    { id: 12, arabic: "الْخَالِق", transliteration: "Al-Khaliq", meaning: "الموجد للأشياء من العدم." },
    { id: 13, arabic: "الْبَارِئ", transliteration: "Al-Bari", meaning: "الذي خلق الخلق بريئاً من التفاوت." },
    { id: 14, arabic: "الْمُصَوِّر", transliteration: "Al-Musawwir", meaning: "الذي صور المخلوقات في أحسن صورة." },
    { id: 15, arabic: "الْغَفَّار", transliteration: "Al-Ghaffar", meaning: "الكثير المغفرة للذنوب." },
    { id: 16, arabic: "الْقَهَّار", transliteration: "Al-Qahhar", meaning: "الذي قهر الجبابرة، ودان له الخلق." },
    { id: 17, arabic: "الْوَهَّاب", transliteration: "Al-Wahhab", meaning: "الكثير العطاء بلا عوض." },
    { id: 18, arabic: "الرَّزَّاق", transliteration: "Ar-Razzaq", meaning: "الذي خلق الأرزاق وتكفل بها." },
    { id: 19, arabic: "الْفَتَّاح", transliteration: "Al-Fattah", meaning: "الذي يفتح أبواب الرحمة والرزق." },
    { id: 20, arabic: "الْعَلِيم", transliteration: "Al-Alim", meaning: "الذي أحاط علمه بكل شيء." },
    { id: 21, arabic: "الْقَابِض", transliteration: "Al-Qabid", meaning: "الذي يقبض الرزق والأرواح." },
    { id: 22, arabic: "الْبَاسِط", transliteration: "Al-Basit", meaning: "الذي يبسط الرزق لمن يشاء." },
    { id: 23, arabic: "الْخَافِض", transliteration: "Al-Khafid", meaning: "الذي يخفض الكفار والمذنبين." },
    { id: 24, arabic: "الرَّافِع", transliteration: "Ar-Rafi", meaning: "الذي يرفع المؤمنين والمتقين." },
    { id: 25, arabic: "الْمُعِزّ", transliteration: "Al-Mu'izz", meaning: "الذي يهب العز لمن يشاء." },
    { id: 26, arabic: "الْمُذِلّ", transliteration: "Al-Mudhill", meaning: "الذي يذل من يشاء." },
    { id: 27, arabic: "السَّمِيع", transliteration: "As-Sami", meaning: "الذي يسمع السر والنجوى." },
    { id: 28, arabic: "الْبَصِير", transliteration: "Al-Basir", meaning: "الذي يبصر كل شيء، الظاهر والباطن." },
    { id: 29, arabic: "الْحَكَم", transliteration: "Al-Hakam", meaning: "الذي يحكم بين الخلق بالعدل." },
    { id: 30, arabic: "الْعَدْل", transliteration: "Al-Adl", meaning: "المنزه عن الظلم والجور." },
    { id: 31, arabic: "اللَّطِيف", transliteration: "Al-Latif", meaning: "الرفيق بعباده، العالم بخفايا الأمور." },
    { id: 32, arabic: "الْخَبِير", transliteration: "Al-Khabir", meaning: "العالم ببواطن الأمور." },
    { id: 33, arabic: "الْحَلِيم", transliteration: "Al-Halim", meaning: "الذي لا يعاجل بالعقوبة." },
    { id: 34, arabic: "الْعَظِيم", transliteration: "Al-Azim", meaning: "الذي له العظمة المطلقة." },
    { id: 35, arabic: "الْغَفُور", transliteration: "Al-Ghafur", meaning: "الذي يكثر من المغفرة." },
    { id: 36, arabic: "الشَّكُور", transliteration: "Ash-Shakur", meaning: "الذي يجازي بالكثير على القليل." },
    { id: 37, arabic: "الْعَلِيّ", transliteration: "Al-Ali", meaning: "الذي علا بذاته وصفاته." },
    { id: 38, arabic: "الْكَبِير", transliteration: "Al-Kabir", meaning: "الذي هو أكبر من كل شيء." },
    { id: 39, arabic: "الْحَفِيظ", transliteration: "Al-Hafiz", meaning: "الذي يحفظ كل شيء." },
    { id: 40, arabic: "الْمُقِيت", transliteration: "Al-Muqit", meaning: "الذي يعطي الأقوات ويحفظها." },
    { id: 41, arabic: "الْحَسِيب", transliteration: "Al-Hasib", meaning: "الكافي لعباده." },
    { id: 42, arabic: "الْجَلِيل", transliteration: "Al-Jalil", meaning: "ذو الجلال والإكرام." },
    { id: 43, arabic: "الْكَرِيم", transliteration: "Al-Karim", meaning: "الواسع العطاء." },
    { id: 44, arabic: "الرَّقِيب", transliteration: "Ar-Raqib", meaning: "المطلع على أحوال العباد." },
    { id: 45, arabic: "الْمُجِيب", transliteration: "Al-Mujib", meaning: "الذي يجيب دعوة الداع." },
    { id: 46, arabic: "الْوَاسِع", transliteration: "Al-Wasi", meaning: "الذي وسع كل شيء رحمة وعلماً." },
    { id: 47, arabic: "الْحَكِيم", transliteration: "Al-Hakim", meaning: "الذي يضع الأشياء في مواضعها." },
    { id: 48, arabic: "الْوَدُود", transliteration: "Al-Wadud", meaning: "المحب لعباده الصالحين." },
    { id: 49, arabic: "الْمَجِيد", transliteration: "Al-Majid", meaning: "العظيم الشأن." },
    { id: 50, arabic: "الْبَاعِث", transliteration: "Al-Ba'ith", meaning: "الذي يبعث الخلق بعد الموت." },
    { id: 51, arabic: "الشَّهِيد", transliteration: "Ash-Shahid", meaning: "المطلع على كل شيء." },
    { id: 52, arabic: "الْحَقّ", transliteration: "Al-Haqq", meaning: "المتحقق وجوده، الثابت." },
    { id: 53, arabic: "الْوَكِيل", transliteration: "Al-Wakil", meaning: "الذي يتوكل عليه العباد." },
    { id: 54, arabic: "الْقَوِيّ", transliteration: "Al-Qawiyy", meaning: "ذو القوة التامة." },
    { id: 55, arabic: "الْمَتِين", transliteration: "Al-Matin", meaning: "الشديد القوة الذي لا تلحقه مشقة." },
    { id: 56, arabic: "الْوَلِيّ", transliteration: "Al-Wali", meaning: "الناصر والمعين." },
    { id: 57, arabic: "الْحَمِيد", transliteration: "Al-Hamid", meaning: "المستحق للحمد والثناء." },
    { id: 58, arabic: "الْمُحْصِي", transliteration: "Al-Muhsi", meaning: "الذي أحصى كل شيء بعلمه." },
    { id: 59, arabic: "الْمُبْدِئ", transliteration: "Al-Mubdi", meaning: "الذي بدأ الخلق." },
    { id: 60, arabic: "الْمُعِيد", transliteration: "Al-Mu'id", meaning: "الذي يعيد الخلق بعد الموت." },
    { id: 61, arabic: "الْمُحْيِي", transliteration: "Al-Muhyi", meaning: "الذي يحيي العظام وهي رميم." },
    { id: 62, arabic: "الْمُمِيت", transliteration: "Al-Mumit", meaning: "الذي بيده الموت والحياة." },
    { id: 63, arabic: "الْحَيّ", transliteration: "Al-Hayy", meaning: "الباقي الذي لا يموت." },
    { id: 64, arabic: "الْقَيُّوم", transliteration: "Al-Qayyum", meaning: "القائم بنفسه، المقيم لغيره." },
    { id: 65, arabic: "الْوَاجِد", transliteration: "Al-Wajid", meaning: "الذي يجد كل ما يطلبه." },
    { id: 66, arabic: "الْمَاجِد", transliteration: "Al-Majid", meaning: "الكثير الشرف." },
    { id: 67, arabic: "الْوَاحِد", transliteration: "Al-Wahid", meaning: "المتفرّد في ذاته وصفاته." },
    { id: 68, arabic: "الصَّمَد", transliteration: "As-Samad", meaning: "الذي يُقصد في الحوائج." },
    { id: 69, arabic: "الْقَادِر", transliteration: "Al-Qadir", meaning: "الذي له القدرة التامة." },
    { id: 70, arabic: "الْمُقْتَدِر", transliteration: "Al-Muqtadir", meaning: "المتناهي في القدرة." },
    { id: 71, arabic: "الْمُقَدِّم", transliteration: "Al-Muqaddim", meaning: "الذي يقدم الأشياء." },
    { id: 72, arabic: "الْمُؤَخِّر", transliteration: "Al-Mu'akhkhir", meaning: "الذي يؤخر الأشياء لحكمة." },
    { id: 73, arabic: "الْأَوَّل", transliteration: "Al-Awwal", meaning: "الذي ليس قبله شيء." },
    { id: 74, arabic: "الْآخِر", transliteration: "Al-Akhir", meaning: "الذي ليس بعده شيء." },
    { id: 75, arabic: "الظَّاهِر", transliteration: "Az-Zahir", meaning: "الذي ليس فوقه شيء." },
    { id: 76, arabic: "الْبَاطِن", transliteration: "Al-Batin", meaning: "الذي ليس دونه شيء." },
    { id: 77, arabic: "الْوَالِي", transliteration: "Al-Wali", meaning: "المالك للأشياء والمتصرف فيها." },
    { id: 78, arabic: "الْمُتَعَالِي", transliteration: "Al-Muta'ali", meaning: "المنزه عن صفات الخلق." },
    { id: 79, arabic: "الْبَرّ", transliteration: "Al-Barr", meaning: "الكثير الإحسان." },
    { id: 80, arabic: "التَّوَّاب", transliteration: "At-Tawwab", meaning: "الذي يقبل التوبة." },
    { id: 81, arabic: "الْمُنْتَقِم", transliteration: "Al-Muntaqim", meaning: "الذي يعاقب العصاة." },
    { id: 82, arabic: "الْعَفُوّ", transliteration: "Al-Afuww", meaning: "الذي يمحو السيئات." },
    { id: 83, arabic: "الرَّءُوف", transliteration: "Ar-Ra'uf", meaning: "الشديد الرحمة." },
    { id: 84, arabic: "مَالِكُ الْمُلْكِ", transliteration: "Malik-ul-Mulk", meaning: "الذي له الملك كله." },
    { id: 85, arabic: "ذُو الْجَلَالِ وَالْإِكْرَامِ", transliteration: "Dhul-Jalal-wal-Ikram", meaning: "صاحب العظمة والإحسان." },
    { id: 86, arabic: "الْمُقْسِط", transliteration: "Al-Muqsit", meaning: "العادل في حكمه." },
    { id: 87, arabic: "الْجَامِع", transliteration: "Al-Jami", meaning: "الذي يجمع الخلق ليوم الحساب." },
    { id: 88, arabic: "الْغَنِيّ", transliteration: "Al-Ghaniyy", meaning: "المستغني عن الخلق." },
    { id: 89, arabic: "الْمُغْنِي", transliteration: "Al-Mughni", meaning: "الذي يغني من يشاء." },
    { id: 90, arabic: "الْمَانِع", transliteration: "Al-Mani", meaning: "الذي يمنع العطاء والبلاء عمن يشاء." },
    { id: 91, arabic: "الضَّارّ", transliteration: "Ad-Darr", meaning: "الذي يقدر الضر بحكمته." },
    { id: 92, arabic: "النَّافِع", transliteration: "An-Nafi", meaning: "الذي يقدر النفع." },
    { id: 93, arabic: "النُّور", transliteration: "An-Nur", meaning: "الذي ينور السماوات والأرض." },
    { id: 94, arabic: "الْهَادِي", transliteration: "Al-Hadi", meaning: "الذي يهدي للحق." },
    { id: 95, arabic: "الْبَدِيع", transliteration: "Al-Badi", meaning: "الذي خلق الخلق على غير مثال سابق." },
    { id: 96, arabic: "الْبَاقِي", transliteration: "Al-Baqi", meaning: "الذي لا يزول." },
    { id: 97, arabic: "الْوَارِث", transliteration: "Al-Warith", meaning: "الذي يرث الأرض ومن عليها." },
    { id: 98, arabic: "الرَّشِيد", transliteration: "Ar-Rashid", meaning: "الذي يرشد الخلق إلى مصالحهم." },
    { id: 99, arabic: "الصَّبُور", transliteration: "As-Sabur", meaning: "الذي لا يعاجل العصاة بالعقوبة." }
];

export const HADITHS: Hadith[] = [
    { id: 1, arabic: "إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى", source: "رواه البخاري ومسلم", category: "الإخلاص" },
    { id: 2, arabic: "لا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ", source: "رواه البخاري ومسلم", category: "الأخوة" },
    { id: 3, arabic: "مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ", source: "رواه البخاري ومسلم", category: "الأخلاق" },
    { id: 4, arabic: "اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ، وَأَتْبِعِ السَّيِّئَةَ الْحَسَنَةَ تَمْحُهَا، وَخَالِقِ النَّاسَ بِخُلُقٍ حَسَنٍ", source: "رواه الترمذي", category: "التقوى" },
    { id: 5, arabic: "تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ", source: "رواه الترمذي", category: "الصدقة" },
    { id: 6, arabic: "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ", source: "رواه مسلم", category: "العلم" },
    { id: 7, arabic: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ", source: "رواه البخاري", category: "القرآن" }
];

export const HISNUL_MUSLIM_DUAS: DuaCategory[] = [
  {
    "ID": 1,
    "TITLE": "أذكار الصباح",
    "icon": "sun",
    "duas": [
      { "ID": 101, "ARABIC_TEXT": "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ لَا إِلَهَ إِلَّا اللَّهُ...", "TRANSLATED_TEXT": "Morning Remembrance", "repeat": 1 },
      { "ID": 102, "ARABIC_TEXT": "اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ", "TRANSLATED_TEXT": "", "repeat": 1 },
      { "ID": 103, "ARABIC_TEXT": "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ", "TRANSLATED_TEXT": "", "repeat": 3 }
    ]
  },
  {
    "ID": 2,
    "TITLE": "أذكار المساء",
    "icon": "moon",
    "duas": [
      { "ID": 201, "ARABIC_TEXT": "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ لَا إِلَهَ إِلَّا اللَّهُ...", "TRANSLATED_TEXT": "", "repeat": 1 },
      { "ID": 202, "ARABIC_TEXT": "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ", "TRANSLATED_TEXT": "", "repeat": 3 }
    ]
  },
  {
    "ID": 10,
    "TITLE": "عند الشدائد",
    "icon": "heart-crack",
    "duas": [
        { "ID": 1001, "ARABIC_TEXT": "لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ", "TRANSLATED_TEXT": "دعاء ذي النون", "repeat": 1 },
        { "ID": 1002, "ARABIC_TEXT": "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ", "TRANSLATED_TEXT": "", "repeat": 1 },
        { "ID": 1003, "ARABIC_TEXT": "اللَّهُمَّ إِنِّي أَشْكُو إِلَيْكَ ضَعْفَ قُوَّتِي، وَقِلَّةَ حِيلَتِي، وَهَوَانِي عَلَى النَّاسِ", "TRANSLATED_TEXT": "دعاء الطائف", "repeat": 1 }
    ]
  },
  {
      "ID": 11,
      "TITLE": "النجاح والتوفيق",
      "icon": "star",
      "duas": [
          { "ID": 1101, "ARABIC_TEXT": "اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا", "TRANSLATED_TEXT": "عند الامتحان", "repeat": 1 },
          { "ID": 1102, "ARABIC_TEXT": "رَبِّ اشْرَحْ لِي صَدْرِي * وَيَسِّرْ لِي أَمْرِي * وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي * يَفْقَهُوا قَوْلِي", "TRANSLATED_TEXT": "دعاء موسى عليه السلام", "repeat": 1 }
      ]
  },
  {
      "ID": 12,
      "TITLE": "المغفرة والتوبة",
      "icon": "refresh",
      "duas": [
          { "ID": 1201, "ARABIC_TEXT": "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ...", "TRANSLATED_TEXT": "سيد الاستغفار", "repeat": 1 },
          { "ID": 1202, "ARABIC_TEXT": "رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ", "TRANSLATED_TEXT": "دعاء آدم عليه السلام", "repeat": 1 }
      ]
  },
  {
    "ID": 3,
    "TITLE": "الهم والحزن",
    "icon": "cloud",
    "duas": [
        { "ID": 301, "ARABIC_TEXT": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ...", "TRANSLATED_TEXT": "", "repeat": 1 },
        { "ID": 302, "ARABIC_TEXT": "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ", "TRANSLATED_TEXT": "", "repeat": 1 }
    ]
  },
  {
      "ID": 4,
      "TITLE": "أدعية قرآنية",
      "icon": "book",
      "duas": [
          { "ID": 401, "ARABIC_TEXT": "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", "TRANSLATED_TEXT": "", "repeat": 1 },
          { "ID": 402, "ARABIC_TEXT": "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا", "TRANSLATED_TEXT": "", "repeat": 1 }
      ]
  },
  {
      "ID": 5,
      "TITLE": "قضاء الحاجة",
      "icon": "hands",
      "duas": [
          { "ID": 501, "ARABIC_TEXT": "اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ...", "TRANSLATED_TEXT": "دعاء الاستخارة", "repeat": 1 }
      ]
  },
  {
      "ID": 6,
      "TITLE": "النوم",
      "icon": "moon-stars",
      "duas": [
          { "ID": 601, "ARABIC_TEXT": "بِاسْمِكَ رَبِّـي وَضَعْـتُ جَنْـبي ، وَبِكَ أَرْفَعُـه...", "TRANSLATED_TEXT": "", "repeat": 1 }
      ]
  },
  {
    "ID": 7,
    "TITLE": "السفر",
    "icon": "car",
    "duas": [
        { "ID": 701, "ARABIC_TEXT": "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ...", "TRANSLATED_TEXT": "", "repeat": 1 }
    ]
  },
  {
    "ID": 8,
    "TITLE": "المسجد",
    "icon": "mosque",
    "duas": [
        { "ID": 801, "ARABIC_TEXT": "اللَّهُمَّ اجْعَلْ فِي قَلْبِي نُوراً، وَفِي لِسَانِي نُوراً...", "TRANSLATED_TEXT": "", "repeat": 1 }
    ]
  },
  {
    "ID": 9,
    "TITLE": "الطعام",
    "icon": "food",
    "duas": [
        { "ID": 901, "ARABIC_TEXT": "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ", "TRANSLATED_TEXT": "", "repeat": 1 }
    ]
  }
];

export const DEFAULT_PROFILE: Profile = {
    name: "المستخدم",
    bio: "اللهم اجعلنا من الذاكرين الله كثيراً",
    totalCount: 0,
    streak: 0,
    dailyGoal: 100,
    joinDate: new Date().toISOString(),
    profileImage: "",
    coverImage: "",
    instagramUsername: "",
    tiktokUsername: "",
    youtubeUsername: "",
    twitterUsername: "",
    level: 1,
    history: [],
    companion: {
        name: "نبراس",
        personality: "صديق ورفيق درب روحي، حكيم وناصح، يشجع على العبادة والأثر الطيب، ويتحدث بأسلوب ودي قريب للقلب.",
        memory: [],
        chatHistory: []
    }
};

export const DEFAULT_SETTINGS: Settings = {
    language: 'ar',
    theme: 'dark_matte',
    appearanceMode: 'auto',
    notificationsEnabled: true,
    timeFormat: '12',
    vibration: true,
    soundEnabled: true,
    prayerMethod: 4,
    dailyDhikrGoal: 100,
    dailyQuranGoal: 5,
    fontSize: 20,
    fontFamily: 'Amiri',
    appFontFamily: 'Thmanyah',
    primaryColor: '#0b57d0',
    appStyle: 'main',
    appLayout: 'compact',
    readingMode: 'mushaf',
    quranTheme: 'sepia',
    showFloatingButtons: true,
    adaptiveView: true,
    showGreeting: true,
    showPrayerHero: true,
    autoPlayAudio: false,
    highQualityAudio: true,
    tasbihDesign: 'classic',
    glassmorphism: false,
    fontScale: 'small',
    tabBarStyle: 'floating',
    tabBarSize: 'small',
    tabBarIconStyle: 'duotone',
    appIconStyle: 'modern',
    tabBarOrder: ['home', 'quran', 'audio', 'tasbih', 'duas', 'settings'],
    tabBarCustomIcons: {},
    animationSpeed: 1,
    enableExperimentalAnimations: false,
    showDevStats: false,
    devStatsLevel: 'basic',
    hapticIntensity: 1,
    performanceMode: 'balanced',
    developerMode: false,
    experimentalFeatures: [],
    numberSystem: 'en',
    colorblindMode: 'none',
    hasCompletedOnboarding: false,
    systemBlurAmount: 64,
    globalWidgetStyle: 'glass',
    widgetGlassBlur: 24,
    widgetGlassOpacity: 30,
    widgetGlass: 20,
    widgetFrosted: 15,
    widgetBorderRadius: 28,
    widgetBorderIntensity: 8,
    enableWidgetGlow: false,
    enableWidgetBorderBeam: false,
    widgetHoverEffect: 'lift',
    showQuickThemes: true,
    prayerWidgetShape: 'minimal',
    prayerWidgetGradient: true,
    prayerProximityPulse: true,
    oledMode: false,
    highContrastMode: false,
    hadithWidgetShape: 'minimal',
    sectionsWidgetShape: 'minimal',
    samsungNowBarEnabled: false,
    nowBarDesignStyle: 'emerald_luxury',
    notificationDesignStyle: 'aurora_glow',
    nowBarShowRemaining: true,
    nowBarSoundAlert: 'athan_short',
    tabBarBlur: 24,
    tabBarOpacity: 30,
    tabBarGlass: 20,
    tabBarFrosted: 65,
    tabBarBorderRadius: 99,
    tabBarBorderIntensity: 8,
    tabBarUseGradient: false,
    tabBarPrimaryColor: '#09090b',
    tabBarSecondaryColor: '#1e1b4b',
    tabBarGradientAngle: 135,
    unifyWidgetsStyle: true,
    globalBackgroundStyle: 'default',
    globalBackgroundImage: '',
    globalBackgroundBlur: 20,
    globalBackgroundOpacity: 40,
    globalBackgroundColor: '#09090b',
    globalBackgroundGradient: 'linear-gradient(135deg, #09090b 0%, #1e1b4b 100%)',
    widgetLayout: [
        { id: 'prayer', size: '4x2', hidden: false, order: 0, styleTheme: 'glass' },
        { id: 'hadith', size: '4x2', hidden: false, order: 1, styleTheme: 'glass' },
        { id: 'spiritual', size: '4x2', hidden: true, order: 2, styleTheme: 'glass' },
        { id: 'practical', size: '4x2', hidden: false, order: 3, styleTheme: 'glass' },
        { id: 'knowledge', size: '4x2', hidden: true, order: 4, styleTheme: 'glass' },
        { id: 'ramadan', size: '4x2', hidden: true, order: 5, styleTheme: 'glass' },
        { id: 'mosque', size: '2x2', hidden: true, order: 6, styleTheme: 'glass' }
    ]
};

export const PREMIUM_BACKGROUNDS = [
    { id: 'geometric', url: 'https://images.unsplash.com/photo-image-1', name: 'Geometric Abstract' },
    { id: 'mosque_silhouette', url: 'https://images.unsplash.com/photo-1590072223832-d76077bab47a?q=80&w=1000&auto=format&fit=crop', name: 'Mosque Night' },
    { id: 'desert_dusk', url: 'https://images.unsplash.com/photo-1542401886-65d6c61db217?q=80&w=1000&auto=format&fit=crop', name: 'Desert Dusk' },
    { id: 'ethereal_glow', url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1000&auto=format&fit=crop', name: 'Ethereal Glow' },
    { id: 'cosmic_peace', url: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?q=80&w=1000&auto=format&fit=crop', name: 'Cosmic Peace' },
    { id: 'minimal_sand', url: 'https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?q=80&w=1000&auto=format&fit=crop', name: 'Minimal Sand' }
];

export const PRAYER_METHODS: { id: PrayerMethod, name: string }[] = [
    { id: 2, name: 'ISNA (أمريكا الشمالية)' },
    { id: 3, name: 'MWL (رابطة العالم الإسلامي)' },
    { id: 4, name: 'Makkah (أم القرى، مكة)' },
    { id: 5, name: 'Karachi (كراتشي)' },
    { id: 8, name: 'Kuwait (الكويت)' },
    { id: 15, name: 'Moonsighting Committee Worldwide' },
];

export const DEFAULT_WIDGETS: WidgetInstance[] = [
    { id: '1', type: 'prayer', style: 'glass', size: '4x2', order: 0 },
    { id: '2', type: 'date', style: 'neon', size: '2x2', order: 1 },
    { id: '3', type: 'asma', style: 'midnight', size: '2x2', order: 2 },
    { id: '4', type: 'hadith', style: 'minimalist', size: '2x1', order: 3 },
];

export const RECITERS_DB = [
    { 
        id: 'ar.alafasy', 
        name: 'مشاري العفاسي', 
        style: 'صوت عذب وهادئ',
        desc: 'قراءة متميزة بالسكينة والوضوح التام'
    },
    { 
        id: 'ar.abdurrahmansudais', 
        name: 'عبد الرحمن السديس', 
        style: 'نبرة قوية وخشوع',
        desc: 'إمام الحرم المكي الشريف المسقوف بالهيبة'
    },
    { 
        id: 'ar.minshawi', 
        name: 'محمد المنشاوي', 
        style: 'مدرسة التجويد الخاشع',
        desc: 'أيقونة القراءة المصرية الحزينة والمؤثرة'
    },
    { 
        id: 'ar.husary', 
        name: 'محمود خليل الحصري', 
        style: 'شيخ المقارئ المصرية',
        desc: 'الأستاذ الأول في ضبط الأحكام ومخارج الحروف'
    },
    { 
        id: 'ar.abdulbasitmurattal', 
        name: 'عبد الباسط عبد الصمد', 
        style: 'كوكبة القراء العرب',
        desc: 'صاحب الحنجرة الذهبية التي أبهرت العالم'
    },
];

export const TAFSEER_EDITIONS = [
    { 
        id: 'ar.muyassar', 
        name: 'التفسير الميسر',
        desc: 'بيان معاصر وسهل المعنى بعبارة موجزة'
    },
    { 
        id: 'ar.jalalayn', 
        name: 'تفسير الجلالين',
        desc: 'من أشهر التفاسير المختصرة والشاملة للمعنى'
    },
    { 
        id: 'ar.qurtubi', 
        name: 'تفسير القرطبي',
        desc: 'موسوعة فقهية وتفسيرية شاملة ومفصلة للأحكام'
    },
    { 
        id: 'ar.ibnkathir', 
        name: 'تفسير ابن كثير',
        desc: 'عمدة التفسير بالمأثور ببيان الآيات والسنن'
    },
];
