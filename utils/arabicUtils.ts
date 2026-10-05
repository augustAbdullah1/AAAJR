/**
 * Comprehensive Arabic text utilities for search, normalization, and Quran Surah querying.
 * Supports diacritics/tashkeel stripping, alef/hamza/taa normalization, and all 114 Surahs metadata.
 */

export interface SurahMeta {
  number: number;
  name: string; // Plain Arabic without tashkeel
  nameWithTashkeel: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
  page: number;
}

/**
 * Normalizes Arabic text by removing all tashkeel/diacritics,
 * standardizing Alefs, Hamzas, Taa Marbuta, Alef Maksura, and removing Tatweel.
 */
export const normalizeArabicText = (text: string | null | undefined): string => {
  if (!text) return '';
  return text
    // 1. Remove all Arabic diacritics / tashkeel
    // Fathah (\u064E), Dammah (\u064F), Kasrah (\u0650), Sukun (\u0652), Shaddah (\u0651), Tanween (\u064B, \u064C, \u064D), Superscript Alef (\u0670), Quranic marks
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g, '')
    // 2. Normalize Alef variations: [أإآٱ] -> ا
    .replace(/[أإآٱ]/g, 'ا')
    // 3. Normalize Taa Marbuta: ة -> ه
    .replace(/ة/g, 'ه')
    // 4. Normalize Alef Maksura: ى -> ي
    .replace(/ى/g, 'ي')
    // 5. Normalize Hamzas: ؤ -> و, ئ -> ي, ء -> ''
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    // 6. Remove Tatweel (kashida): ـ
    .replace(/ـ/g, '')
    // 7. Strip special quotes or brackets
    .replace(/["'«»()\[\]]/g, '')
    // 8. Lowercase and trim
    .trim()
    .toLowerCase();
};

/**
 * Strips common Arabic prefixes like "سورة" / "سوره" / "ال" for flexible searching.
 */
export const stripArabicPrefixes = (text: string): string => {
  let cleaned = normalizeArabicText(text);
  cleaned = cleaned.replace(/^(سوره|سورة)\s+/, '');
  return cleaned;
};

/**
 * Checks whether a given surah matches a search query, with or without tashkeel, prefixes, or transliterations.
 */
export const matchesSurahQuery = (
  surah: {
    number: number;
    name: string;
    englishName?: string;
    englishNameTranslation?: string;
  },
  query: string
): boolean => {
  if (!query || !query.trim()) return true;

  const rawQuery = query.trim().toLowerCase();
  // Check exact number match first
  if (surah.number.toString() === rawQuery) return true;

  const normQuery = normalizeArabicText(query);
  const normSurah = normalizeArabicText(surah.name);

  // Direct includes check with normalized strings
  if (normSurah.includes(normQuery)) return true;

  // Prefix-stripped match ("سورة البقرة" vs "البقرة" vs "بقرة")
  const strippedQuery = stripArabicPrefixes(query);
  const strippedSurah = stripArabicPrefixes(surah.name);

  if (strippedSurah.includes(strippedQuery) || strippedSurah.replace(/^ال/, '').includes(strippedQuery.replace(/^ال/, ''))) {
    return true;
  }

  // Check English transliteration or English translation
  if (surah.englishName && surah.englishName.toLowerCase().includes(rawQuery)) {
    return true;
  }
  if (surah.englishNameTranslation && surah.englishNameTranslation.toLowerCase().includes(rawQuery)) {
    return true;
  }

  return false;
};

/**
 * Complete metadata for all 114 Surahs of the Holy Quran
 */
export const SURAHS_114_LIST: SurahMeta[] = [
  { number: 1, name: "الفاتحة", nameWithTashkeel: "سُورَةُ الفَاتِحَةِ", englishName: "Al-Faatiha", englishNameTranslation: "The Opening", numberOfAyahs: 7, revelationType: "Meccan", page: 1 },
  { number: 2, name: "البقرة", nameWithTashkeel: "سُورَةُ البَقَرَةِ", englishName: "Al-Baqara", englishNameTranslation: "The Cow", numberOfAyahs: 286, revelationType: "Medinan", page: 2 },
  { number: 3, name: "آل عمران", nameWithTashkeel: "سُورَةُ آلِ عِمْرَانَ", englishName: "Aal-i-Imraan", englishNameTranslation: "The Family of Imran", numberOfAyahs: 200, revelationType: "Medinan", page: 50 },
  { number: 4, name: "النساء", nameWithTashkeel: "سُورَةُ النِّسَاءِ", englishName: "An-Nisaa", englishNameTranslation: "The Women", numberOfAyahs: 176, revelationType: "Medinan", page: 77 },
  { number: 5, name: "المائدة", nameWithTashkeel: "سُورَةُ المَائـِدَةِ", englishName: "Al-Maaida", englishNameTranslation: "The Table Spread", numberOfAyahs: 120, revelationType: "Medinan", page: 106 },
  { number: 6, name: "الأنعام", nameWithTashkeel: "سُورَةُ الأَنْعَامِ", englishName: "Al-An'aam", englishNameTranslation: "The Cattle", numberOfAyahs: 165, revelationType: "Meccan", page: 128 },
  { number: 7, name: "الأعراف", nameWithTashkeel: "سُورَةُ الأَعْرَافِ", englishName: "Al-A'raaf", englishNameTranslation: "The Heights", numberOfAyahs: 206, revelationType: "Meccan", page: 151 },
  { number: 8, name: "الأنفال", nameWithTashkeel: "سُورَةُ الأَنْفَالِ", englishName: "Al-Anfaal", englishNameTranslation: "The Spoils of War", numberOfAyahs: 75, revelationType: "Medinan", page: 177 },
  { number: 9, name: "التوبة", nameWithTashkeel: "سُورَةُ التَّوْبَةِ", englishName: "At-Tawba", englishNameTranslation: "The Repentance", numberOfAyahs: 129, revelationType: "Medinan", page: 187 },
  { number: 10, name: "يونس", nameWithTashkeel: "سُورَةُ يُونُسَ", englishName: "Yunus", englishNameTranslation: "Jonah", numberOfAyahs: 109, revelationType: "Meccan", page: 208 },
  { number: 11, name: "هود", nameWithTashkeel: "سُورَةُ هُودٍ", englishName: "Hud", englishNameTranslation: "Hud", numberOfAyahs: 123, revelationType: "Meccan", page: 221 },
  { number: 12, name: "يوسف", nameWithTashkeel: "سُورَةُ يُوسُفَ", englishName: "Yusuf", englishNameTranslation: "Joseph", numberOfAyahs: 111, revelationType: "Meccan", page: 235 },
  { number: 13, name: "الرعد", nameWithTashkeel: "سُورَةُ الرَّعْدِ", englishName: "Ar-Ra'd", englishNameTranslation: "The Thunder", numberOfAyahs: 43, revelationType: "Medinan", page: 249 },
  { number: 14, name: "إبراهيم", nameWithTashkeel: "سُورَةُ إِبْرَاهِيمَ", englishName: "Ibrahim", englishNameTranslation: "Abraham", numberOfAyahs: 52, revelationType: "Meccan", page: 255 },
  { number: 15, name: "الحجر", nameWithTashkeel: "سُورَةُ الحِجْرِ", englishName: "Al-Hijr", englishNameTranslation: "The Rocky Tract", numberOfAyahs: 99, revelationType: "Meccan", page: 262 },
  { number: 16, name: "النحل", nameWithTashkeel: "سُورَةُ النَّحْلِ", englishName: "An-Nahl", englishNameTranslation: "The Bee", numberOfAyahs: 128, revelationType: "Meccan", page: 267 },
  { number: 17, name: "الإسراء", nameWithTashkeel: "سُورَةُ الإِسْرَاءِ", englishName: "Al-Israa", englishNameTranslation: "The Night Journey", numberOfAyahs: 111, revelationType: "Meccan", page: 282 },
  { number: 18, name: "الكهف", nameWithTashkeel: "سُورَةُ الكَهْفِ", englishName: "Al-Kahf", englishNameTranslation: "The Cave", numberOfAyahs: 110, revelationType: "Meccan", page: 293 },
  { number: 19, name: "مريم", nameWithTashkeel: "سُورَةُ مَرْيَمَ", englishName: "Maryam", englishNameTranslation: "Mary", numberOfAyahs: 98, revelationType: "Meccan", page: 305 },
  { number: 20, name: "طه", nameWithTashkeel: "سُورَةُ طه", englishName: "Taa-Haa", englishNameTranslation: "Ta-Ha", numberOfAyahs: 135, revelationType: "Meccan", page: 312 },
  { number: 21, name: "الأنبياء", nameWithTashkeel: "سُورَةُ الأَنْبِيَاءِ", englishName: "Al-Anbiyaa", englishNameTranslation: "The Prophets", numberOfAyahs: 112, revelationType: "Meccan", page: 322 },
  { number: 22, name: "الحج", nameWithTashkeel: "سُورَةُ الحَجِّ", englishName: "Al-Hajj", englishNameTranslation: "The Pilgrimage", numberOfAyahs: 78, revelationType: "Medinan", page: 332 },
  { number: 23, name: "المؤمنون", nameWithTashkeel: "سُورَةُ المُؤْمِنُونَ", englishName: "Al-Muminoon", englishNameTranslation: "The Believers", numberOfAyahs: 118, revelationType: "Meccan", page: 342 },
  { number: 24, name: "النور", nameWithTashkeel: "سُورَةُ النُّورِ", englishName: "An-Noor", englishNameTranslation: "The Light", numberOfAyahs: 64, revelationType: "Medinan", page: 350 },
  { number: 25, name: "الفرقان", nameWithTashkeel: "سُورَةُ الفُرْقَانِ", englishName: "Al-Furqaan", englishNameTranslation: "The Criterion", numberOfAyahs: 77, revelationType: "Meccan", page: 359 },
  { number: 26, name: "الشعراء", nameWithTashkeel: "سُورَةُ الشُّعَرَاءِ", englishName: "Ash-Shu'araa", englishNameTranslation: "The Poets", numberOfAyahs: 227, revelationType: "Meccan", page: 367 },
  { number: 27, name: "النمل", nameWithTashkeel: "سُورَةُ النَّمْلِ", englishName: "An-Naml", englishNameTranslation: "The Ant", numberOfAyahs: 93, revelationType: "Meccan", page: 377 },
  { number: 28, name: "القصص", nameWithTashkeel: "سُورَةُ القَصَصِ", englishName: "Al-Qasas", englishNameTranslation: "The Stories", numberOfAyahs: 88, revelationType: "Meccan", page: 385 },
  { number: 29, name: "العنكبوت", nameWithTashkeel: "سُورَةُ العَنْكَبُوتِ", englishName: "Al-Ankaboot", englishNameTranslation: "The Spider", numberOfAyahs: 69, revelationType: "Meccan", page: 396 },
  { number: 30, name: "الروم", nameWithTashkeel: "سُورَةُ الرُّومِ", englishName: "Ar-Room", englishNameTranslation: "The Romans", numberOfAyahs: 60, revelationType: "Meccan", page: 404 },
  { number: 31, name: "لقمان", nameWithTashkeel: "سُورَةُ لُقْمَانَ", englishName: "Luqman", englishNameTranslation: "Luqman", numberOfAyahs: 34, revelationType: "Meccan", page: 411 },
  { number: 32, name: "السجدة", nameWithTashkeel: "سُورَةُ السَّجْدَةِ", englishName: "As-Sajda", englishNameTranslation: "The Prostration", numberOfAyahs: 30, revelationType: "Meccan", page: 415 },
  { number: 33, name: "الأحزاب", nameWithTashkeel: "سُورَةُ الأَحْزَابِ", englishName: "Al-Ahzaab", englishNameTranslation: "The Combined Forces", numberOfAyahs: 73, revelationType: "Medinan", page: 418 },
  { number: 34, name: "سبأ", nameWithTashkeel: "سُورَةُ سَبَإٍ", englishName: "Saba", englishNameTranslation: "Sheba", numberOfAyahs: 54, revelationType: "Meccan", page: 428 },
  { number: 35, name: "فاطر", nameWithTashkeel: "سُورَةُ فَاطِرٍ", englishName: "Faatir", englishNameTranslation: "Originator", numberOfAyahs: 45, revelationType: "Meccan", page: 434 },
  { number: 36, name: "يس", nameWithTashkeel: "سُورَةُ يس", englishName: "Yaseen", englishNameTranslation: "Ya-Sin", numberOfAyahs: 83, revelationType: "Meccan", page: 440 },
  { number: 37, name: "الصافات", nameWithTashkeel: "سُورَةُ الصَّافَّاتِ", englishName: "As-Saaffaat", englishNameTranslation: "Those who set the Ranks", numberOfAyahs: 182, revelationType: "Meccan", page: 446 },
  { number: 38, name: "ص", nameWithTashkeel: "سُورَةُ ص", englishName: "Saad", englishNameTranslation: "The Letter Saad", numberOfAyahs: 88, revelationType: "Meccan", page: 453 },
  { number: 39, name: "الزمر", nameWithTashkeel: "سُورَةُ الزُّمَرِ", englishName: "Az-Zumar", englishNameTranslation: "The Troops", numberOfAyahs: 75, revelationType: "Meccan", page: 458 },
  { number: 40, name: "غافر", nameWithTashkeel: "سُورَةُ غَافِرٍ", englishName: "Ghafir", englishNameTranslation: "The Forgiver", numberOfAyahs: 85, revelationType: "Meccan", page: 467 },
  { number: 41, name: "فصلت", nameWithTashkeel: "سُورَةُ فُصِّلَتْ", englishName: "Fussilat", englishNameTranslation: "Explained in Detail", numberOfAyahs: 54, revelationType: "Meccan", page: 477 },
  { number: 42, name: "الشورى", nameWithTashkeel: "سُورَةُ الشُّورَى", englishName: "Ash-Shura", englishNameTranslation: "The Consultation", numberOfAyahs: 53, revelationType: "Meccan", page: 483 },
  { number: 43, name: "الزخرف", nameWithTashkeel: "سُورَةُ الزُّخْرُفِ", englishName: "Az-Zukhruf", englishNameTranslation: "The Ornaments of Gold", numberOfAyahs: 89, revelationType: "Meccan", page: 489 },
  { number: 44, name: "الدخان", nameWithTashkeel: "سُورَةُ الدُّخَانِ", englishName: "Ad-Dukhaan", englishNameTranslation: "The Smoke", numberOfAyahs: 59, revelationType: "Meccan", page: 496 },
  { number: 45, name: "الجاثية", nameWithTashkeel: "سُورَةُ الجَاثِيَةِ", englishName: "Al-Jaathiya", englishNameTranslation: "The Crouching", numberOfAyahs: 37, revelationType: "Meccan", page: 499 },
  { number: 46, name: "الأحقاف", nameWithTashkeel: "سُورَةُ الأَحْقَافِ", englishName: "Al-Ahqaf", englishNameTranslation: "The Wind-Curved Sandhills", numberOfAyahs: 35, revelationType: "Meccan", page: 502 },
  { number: 47, name: "محمد", nameWithTashkeel: "سُورَةُ مُحَمَّدٍ", englishName: "Muhammad", englishNameTranslation: "Muhammad", numberOfAyahs: 38, revelationType: "Medinan", page: 507 },
  { number: 48, name: "الفتح", nameWithTashkeel: "سُورَةُ الفَتْحِ", englishName: "Al-Fath", englishNameTranslation: "The Victory", numberOfAyahs: 29, revelationType: "Medinan", page: 511 },
  { number: 49, name: "الحجرات", nameWithTashkeel: "سُورَةُ الحُجُرَاتِ", englishName: "Al-Hujuraat", englishNameTranslation: "The Rooms", numberOfAyahs: 18, revelationType: "Medinan", page: 515 },
  { number: 50, name: "ق", nameWithTashkeel: "سُورَةُ ق", englishName: "Qaaf", englishNameTranslation: "The Letter Qaf", numberOfAyahs: 45, revelationType: "Meccan", page: 518 },
  { number: 51, name: "الذاريات", nameWithTashkeel: "سُورَةُ الذَّارِيَاتِ", englishName: "Adh-Dhaariyat", englishNameTranslation: "The Winnowing Winds", numberOfAyahs: 60, revelationType: "Meccan", page: 520 },
  { number: 52, name: "الطور", nameWithTashkeel: "سُورَةُ الطُّورِ", englishName: "At-Toor", englishNameTranslation: "The Mount", numberOfAyahs: 49, revelationType: "Meccan", page: 523 },
  { number: 53, name: "النجم", nameWithTashkeel: "سُورَةُ النَّجْمِ", englishName: "An-Najm", englishNameTranslation: "The Star", numberOfAyahs: 62, revelationType: "Meccan", page: 526 },
  { number: 54, name: "القمر", nameWithTashkeel: "سُورَةُ القَمَرِ", englishName: "Al-Qamar", englishNameTranslation: "The Moon", numberOfAyahs: 55, revelationType: "Meccan", page: 528 },
  { number: 55, name: "الرحمن", nameWithTashkeel: "سُورَةُ الرَّحْمَن", englishName: "Ar-Rahmaan", englishNameTranslation: "The Beneficent", numberOfAyahs: 78, revelationType: "Medinan", page: 531 },
  { number: 56, name: "الواقعة", nameWithTashkeel: "سُورَةُ الوَاقِعَةِ", englishName: "Al-Waaqia", englishNameTranslation: "The Inevitable", numberOfAyahs: 96, revelationType: "Meccan", page: 534 },
  { number: 57, name: "الحديد", nameWithTashkeel: "سُورَةُ الحَدِيدِ", englishName: "Al-Hadid", englishNameTranslation: "The Iron", numberOfAyahs: 29, revelationType: "Medinan", page: 537 },
  { number: 58, name: "المجادلة", nameWithTashkeel: "سُورَةُ المُجَادِلَةِ", englishName: "Al-Mujaadila", englishNameTranslation: "The Pleading Woman", numberOfAyahs: 22, revelationType: "Medinan", page: 542 },
  { number: 59, name: "الحشر", nameWithTashkeel: "سُورَةُ الحَشْرِ", englishName: "Al-Hashr", englishNameTranslation: "The Exile", numberOfAyahs: 24, revelationType: "Medinan", page: 545 },
  { number: 60, name: "الممتحنة", nameWithTashkeel: "سُورَةُ المُمْتَحَنَةِ", englishName: "Al-Mumtahana", englishNameTranslation: "She that is to be examined", numberOfAyahs: 13, revelationType: "Medinan", page: 549 },
  { number: 61, name: "الصف", nameWithTashkeel: "سُورَةُ الصَّفِّ", englishName: "As-Saff", englishNameTranslation: "The Ranks", numberOfAyahs: 14, revelationType: "Medinan", page: 551 },
  { number: 62, name: "الجمعة", nameWithTashkeel: "سُورَةُ الجُمُعَةِ", englishName: "Al-Jumu'a", englishNameTranslation: "The Congregation, Friday", numberOfAyahs: 11, revelationType: "Medinan", page: 553 },
  { number: 63, name: "المنافقون", nameWithTashkeel: "سُورَةُ المُنَافِقُونَ", englishName: "Al-Munaafiqoon", englishNameTranslation: "The Hypocrites", numberOfAyahs: 11, revelationType: "Medinan", page: 554 },
  { number: 64, name: "التغابن", nameWithTashkeel: "سُورَةُ التَّغَابُنِ", englishName: "At-Taghaabun", englishNameTranslation: "The Mutual Disillusion", numberOfAyahs: 18, revelationType: "Medinan", page: 556 },
  { number: 65, name: "الطلاق", nameWithTashkeel: "سُورَةُ الطَّلَاقِ", englishName: "At-Talaaq", englishNameTranslation: "The Divorce", numberOfAyahs: 12, revelationType: "Medinan", page: 558 },
  { number: 66, name: "التحريم", nameWithTashkeel: "سُورَةُ التَّحْرِيمِ", englishName: "At-Tahrim", englishNameTranslation: "The Prohibition", numberOfAyahs: 12, revelationType: "Medinan", page: 560 },
  { number: 67, name: "الملك", nameWithTashkeel: "سُورَةُ المُلْكِ", englishName: "Al-Mulk", englishNameTranslation: "The Sovereignty", numberOfAyahs: 30, revelationType: "Meccan", page: 562 },
  { number: 68, name: "القلم", nameWithTashkeel: "سُورَةُ القَلَمِ", englishName: "Al-Qalam", englishNameTranslation: "The Pen", numberOfAyahs: 52, revelationType: "Meccan", page: 564 },
  { number: 69, name: "الحاقة", nameWithTashkeel: "سُورَةُ الحَاقَّةِ", englishName: "Al-Haaqqa", englishNameTranslation: "The Reality", numberOfAyahs: 52, revelationType: "Meccan", page: 566 },
  { number: 70, name: "المعارج", nameWithTashkeel: "سُورَةُ المَعَارِجِ", englishName: "Al-Ma'aarij", englishNameTranslation: "The Ascending Stairways", numberOfAyahs: 44, revelationType: "Meccan", page: 568 },
  { number: 71, name: "نوح", nameWithTashkeel: "سُورَةُ نُوحٍ", englishName: "Nooh", englishNameTranslation: "Noah", numberOfAyahs: 28, revelationType: "Meccan", page: 570 },
  { number: 72, name: "الجن", nameWithTashkeel: "سُورَةُ الجِنِّ", englishName: "Al-Jinn", englishNameTranslation: "The Jinn", numberOfAyahs: 28, revelationType: "Meccan", page: 572 },
  { number: 73, name: "المزمل", nameWithTashkeel: "سُورَةُ المُزَّمِّلِ", englishName: "Al-Muzzammil", englishNameTranslation: "The Enshrouded One", numberOfAyahs: 20, revelationType: "Meccan", page: 574 },
  { number: 74, name: "المدثر", nameWithTashkeel: "سُورَةُ المُدَّثِّرِ", englishName: "Al-Muddaththir", englishNameTranslation: "The Cloaked One", numberOfAyahs: 56, revelationType: "Meccan", page: 575 },
  { number: 75, name: "القيامة", nameWithTashkeel: "سُورَةُ القِيَامَةِ", englishName: "Al-Qiyaama", englishNameTranslation: "The Resurrection", numberOfAyahs: 40, revelationType: "Meccan", page: 577 },
  { number: 76, name: "الإنسان", nameWithTashkeel: "سُورَةُ الإِنْسَانِ", englishName: "Al-Insaan", englishNameTranslation: "The Human", numberOfAyahs: 31, revelationType: "Medinan", page: 578 },
  { number: 77, name: "المرسلات", nameWithTashkeel: "سُورَةُ المُرْسَلَاتِ", englishName: "Al-Mursalaat", englishNameTranslation: "The Emissaries", numberOfAyahs: 50, revelationType: "Meccan", page: 580 },
  { number: 78, name: "النبأ", nameWithTashkeel: "سُورَةُ النَّبَإِ", englishName: "An-Naba", englishNameTranslation: "The Tidings", numberOfAyahs: 40, revelationType: "Meccan", page: 582 },
  { number: 79, name: "النازعات", nameWithTashkeel: "سُورَةُ النَّازِعَاتِ", englishName: "An-Naazi'aat", englishNameTranslation: "Those who drag forth", numberOfAyahs: 46, revelationType: "Meccan", page: 583 },
  { number: 80, name: "عبس", nameWithTashkeel: "سُورَةُ عَبَسَ", englishName: "Abasa", englishNameTranslation: "He Frowned", numberOfAyahs: 42, revelationType: "Meccan", page: 585 },
  { number: 81, name: "التكوير", nameWithTashkeel: "سُورَةُ التَّكْوِيرِ", englishName: "At-Takwir", englishNameTranslation: "The Overthrowing", numberOfAyahs: 29, revelationType: "Meccan", page: 586 },
  { number: 82, name: "الانفطار", nameWithTashkeel: "سُورَةُ الانْفِطَارِ", englishName: "Al-Infitaar", englishNameTranslation: "The Cleaving", numberOfAyahs: 19, revelationType: "Meccan", page: 587 },
  { number: 83, name: "المطففين", nameWithTashkeel: "سُورَةُ المُطَفِّفِينَ", englishName: "Al-Mutaffifin", englishNameTranslation: "The Defrauding", numberOfAyahs: 36, revelationType: "Meccan", page: 587 },
  { number: 84, name: "الانشقاق", nameWithTashkeel: "سُورَةُ الانْشِقَاقِ", englishName: "Al-Inshiqaaq", englishNameTranslation: "The Splitting Open", numberOfAyahs: 25, revelationType: "Meccan", page: 589 },
  { number: 85, name: "البروج", nameWithTashkeel: "سُورَةُ البُرُوجِ", englishName: "Al-Burooj", englishNameTranslation: "The Constellations", numberOfAyahs: 22, revelationType: "Meccan", page: 590 },
  { number: 86, name: "الطارق", nameWithTashkeel: "سُورَةُ الطَّارِقِ", englishName: "At-Taariq", englishNameTranslation: "The Nightcomer", numberOfAyahs: 17, revelationType: "Meccan", page: 591 },
  { number: 87, name: "الأعلى", nameWithTashkeel: "سُورَةُ الأَعْلَى", englishName: "Al-A'laa", englishNameTranslation: "The Most High", numberOfAyahs: 19, revelationType: "Meccan", page: 591 },
  { number: 88, name: "الغاشية", nameWithTashkeel: "سُورَةُ الغَاشِيَةِ", englishName: "Al-Ghaashiya", englishNameTranslation: "The Overwhelming", numberOfAyahs: 26, revelationType: "Meccan", page: 592 },
  { number: 89, name: "الفجر", nameWithTashkeel: "سُورَةُ الفَجْرِ", englishName: "Al-Fajr", englishNameTranslation: "The Dawn", numberOfAyahs: 30, revelationType: "Meccan", page: 593 },
  { number: 90, name: "البلد", nameWithTashkeel: "سُورَةُ البَلَدِ", englishName: "Al-Balad", englishNameTranslation: "The City", numberOfAyahs: 20, revelationType: "Meccan", page: 594 },
  { number: 91, name: "الشمس", nameWithTashkeel: "سُورَةُ الشَّمْسِ", englishName: "Ash-Shams", englishNameTranslation: "The Sun", numberOfAyahs: 15, revelationType: "Meccan", page: 595 },
  { number: 92, name: "الليل", nameWithTashkeel: "سُورَةُ اللَّيْلِ", englishName: "Al-Layl", englishNameTranslation: "The Night", numberOfAyahs: 21, revelationType: "Meccan", page: 595 },
  { number: 93, name: "الضحى", nameWithTashkeel: "سُورَةُ الضُّحَى", englishName: "Ad-Dhuhaa", englishNameTranslation: "The Morning Hours", numberOfAyahs: 11, revelationType: "Meccan", page: 596 },
  { number: 94, name: "الشرح", nameWithTashkeel: "سُورَةُ الشَّرْحِ", englishName: "Ash-Sharh", englishNameTranslation: "The Relief", numberOfAyahs: 8, revelationType: "Meccan", page: 596 },
  { number: 95, name: "التين", nameWithTashkeel: "سُورَةُ التِّينِ", englishName: "At-Tin", englishNameTranslation: "The Fig", numberOfAyahs: 8, revelationType: "Meccan", page: 597 },
  { number: 96, name: "العلق", nameWithTashkeel: "سُورَةُ العَلَقِ", englishName: "Al-Alaq", englishNameTranslation: "The Clot", numberOfAyahs: 19, revelationType: "Meccan", page: 597 },
  { number: 97, name: "القدر", nameWithTashkeel: "سُورَةُ القَدْرِ", englishName: "Al-Qadr", englishNameTranslation: "The Power", numberOfAyahs: 5, revelationType: "Meccan", page: 598 },
  { number: 98, name: "البينة", nameWithTashkeel: "سُورَةُ البَيِّنَةِ", englishName: "Al-Bayyina", englishNameTranslation: "The Clear Proof", numberOfAyahs: 8, revelationType: "Medinan", page: 598 },
  { number: 99, name: "الزلزلة", nameWithTashkeel: "سُورَةُ الزَّلْزَلَةِ", englishName: "Az-Zalzala", englishNameTranslation: "The Earthquake", numberOfAyahs: 8, revelationType: "Medinan", page: 599 },
  { number: 100, name: "العاديات", nameWithTashkeel: "سُورَةُ العَادِيَاتِ", englishName: "Al-Aadiyaat", englishNameTranslation: "The Courser", numberOfAyahs: 11, revelationType: "Meccan", page: 599 },
  { number: 101, name: "القارعة", nameWithTashkeel: "سُورَةُ القَارِعَةِ", englishName: "Al-Qaari'a", englishNameTranslation: "The Calamity", numberOfAyahs: 11, revelationType: "Meccan", page: 600 },
  { number: 102, name: "التكاثر", nameWithTashkeel: "سُورَةُ التَّكَاثُرِ", englishName: "At-Takaathur", englishNameTranslation: "The Rivalry in world increase", numberOfAyahs: 8, revelationType: "Meccan", page: 600 },
  { number: 103, name: "العصر", nameWithTashkeel: "سُورَةُ العَصْرِ", englishName: "Al-Asr", englishNameTranslation: "The Declining Day", numberOfAyahs: 3, revelationType: "Meccan", page: 601 },
  { number: 104, name: "الهمزة", nameWithTashkeel: "سُورَةُ الهُمَزَةِ", englishName: "Al-Humaza", englishNameTranslation: "The Traducer", numberOfAyahs: 9, revelationType: "Meccan", page: 601 },
  { number: 105, name: "الفيل", nameWithTashkeel: "سُورَةُ الفِيلِ", englishName: "Al-Feel", englishNameTranslation: "The Elephant", numberOfAyahs: 5, revelationType: "Meccan", page: 601 },
  { number: 106, name: "قريش", nameWithTashkeel: "سُورَةُ قُرَيْشٍ", englishName: "Quraish", englishNameTranslation: "Quraysh", numberOfAyahs: 4, revelationType: "Meccan", page: 602 },
  { number: 107, name: "الماعون", nameWithTashkeel: "سُورَةُ المَاعُونِ", englishName: "Al-Maa'oon", englishNameTranslation: "The Small Kindness", numberOfAyahs: 7, revelationType: "Meccan", page: 602 },
  { number: 108, name: "الكوثر", nameWithTashkeel: "سُورَةُ الكَوْثَرِ", englishName: "Al-Kawthar", englishNameTranslation: "The Abundance", numberOfAyahs: 3, revelationType: "Meccan", page: 602 },
  { number: 109, name: "الكافرون", nameWithTashkeel: "سُورَةُ الكَافِرُونَ", englishName: "Al-Kaafiroon", englishNameTranslation: "The Disbelievers", numberOfAyahs: 6, revelationType: "Meccan", page: 603 },
  { number: 110, name: "النصر", nameWithTashkeel: "سُورَةُ النَّصْرِ", englishName: "An-Nasr", englishNameTranslation: "The Divine Support", numberOfAyahs: 3, revelationType: "Medinan", page: 603 },
  { number: 111, name: "المسد", nameWithTashkeel: "سُورَةُ المَسَدِ", englishName: "Al-Masad", englishNameTranslation: "The Palm Fiber", numberOfAyahs: 5, revelationType: "Meccan", page: 603 },
  { number: 112, name: "الإخلاص", nameWithTashkeel: "سُورَةُ الإِخْلَاصِ", englishName: "Al-Ikhlaas", englishNameTranslation: "The Sincerity", numberOfAyahs: 4, revelationType: "Meccan", page: 604 },
  { number: 113, name: "الفلق", nameWithTashkeel: "سُورَةُ الفَلَقِ", englishName: "Al-Falaq", englishNameTranslation: "The Daybreak", numberOfAyahs: 5, revelationType: "Meccan", page: 604 },
  { number: 114, name: "الناس", nameWithTashkeel: "سُورَةُ النَّاسِ", englishName: "An-Naas", englishNameTranslation: "Mankind", numberOfAyahs: 6, revelationType: "Meccan", page: 604 }
];
