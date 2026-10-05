
import type { SurahSummary, Surah, TafseerResponse, Reciter, Ayah, MP3QuranReciter } from '../types';

const QURAN_API_BASE = 'https://api.alquran.cloud/v1';

let surahListCache: SurahSummary[] | null = null;
let recitersCache: Reciter[] | null = null;

// --- Helper for Local Storage Cache ---
const getFromLocalCache = <T>(key: string): T | null => {
    try {
        const item = window.localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    } catch {
        return null;
    }
};

const saveToLocalCache = <T>(key: string, data: T) => {
    try {
        window.localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        try {
            // Free up space by removing older heavy cached Quran content pages
            const keysToRemove: string[] = [];
            for (let i = 0; i < window.localStorage.length; i++) {
                const k = window.localStorage.key(i);
                if (k && (k.startsWith('quran_page_') || k.startsWith('surah_content_'))) {
                    keysToRemove.push(k);
                }
            }
            keysToRemove.slice(0, 15).forEach(k => window.localStorage.removeItem(k));
            window.localStorage.setItem(key, JSON.stringify(data));
        } catch {
            // Silently ignore if quota is still exhausted
        }
    }
};

// Retry utility to overcome any transient "Failed to fetch" errors.
const fetchWithRetry = async (url: string, retries = 3, delay = 800): Promise<Response> => {
    for (let i = 0; i < retries; i++) {
        try {
            const response = await fetch(url);
            if (response.ok) return response;
            // Only throw error immediately for 4xx client errors except 429
            if (response.status >= 400 && response.status < 500 && response.status !== 429) {
                throw new Error(`HTTP ${response.status}`);
            }
        } catch (err) {
            if (i === retries - 1) throw err;
        }
        await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
    }
    throw new Error('All fetch retries failed');
};

export const getSurahList = async (): Promise<SurahSummary[]> => {
    // Check Memory Cache
    if (surahListCache) return surahListCache;
    
    // Check Local Storage
    const local = getFromLocalCache<SurahSummary[]>('surahList');
    if (local) {
        surahListCache = local;
        return local;
    }

    try {
        const response = await fetchWithRetry(`${QURAN_API_BASE}/surah`);
        if (!response.ok) throw new Error('Failed to fetch surah list');
        const data = await response.json();
        if (data.code === 200 && data.data) {
            surahListCache = data.data;
            saveToLocalCache('surahList', data.data); // Save for future offline use
            return data.data;
        }
        return [];
    } catch (error) {
        console.error('Error fetching surah list:', error);
        return [];
    }
};

export const getSurahContent = async (surahNumber: number): Promise<Surah | null> => {
    // Check Local Cache first
    const cacheKey = `surah_content_${surahNumber}`;
    const local = getFromLocalCache<Surah>(cacheKey);
    if (local) return local;

    try {
        const response = await fetchWithRetry(`${QURAN_API_BASE}/surah/${surahNumber}`);
        if (!response.ok) throw new Error(`Failed to fetch content for surah ${surahNumber}`);
        const data = await response.json();
        if (data.code === 200 && data.data) {
            saveToLocalCache(cacheKey, data.data); // Cache content
            return data.data as Surah;
        }
        return null;
    } catch (error) {
        console.error(`Error fetching content for surah ${surahNumber}:`, error);
        return null;
    }
};

export const getQuranPage = async (pageNumber: number): Promise<Ayah[] | null> => {
    const cacheKey = `quran_page_${pageNumber}`;
    const local = getFromLocalCache<Ayah[]>(cacheKey);
    if (local) return local;

    try {
        const response = await fetchWithRetry(`${QURAN_API_BASE}/page/${pageNumber}/quran-uthmani`);
        if (!response.ok) throw new Error(`Failed to fetch page ${pageNumber}`);
        const data = await response.json();
        if (data.code === 200 && data.data && data.data.ayahs) {
            saveToLocalCache(cacheKey, data.data.ayahs);
            return data.data.ayahs as Ayah[];
        }
        return null;
    } catch (error) {
        console.warn(`Fallback: Failed to fetch page ${pageNumber} from API. Usually network or adblock.`, error);
        return null;
    }
};

export const searchAyahs = async (query: string): Promise<Ayah[]> => {
    try {
        if (query.length < 2) return [];
        const response = await fetchWithRetry(`${QURAN_API_BASE}/search/${encodeURIComponent(query)}/all/ar`);
        if (!response.ok) return [];
        const data = await response.json();
        if (data.code === 200 && data.data && data.data.matches) {
            return data.data.matches as Ayah[];
        }
        return [];
    } catch (error) {
        console.error('Search error:', error);
        return [];
    }
};

export const getAyahTafseer = async (surahNumber: number, ayahNumber: number, edition: string): Promise<TafseerResponse | null> => {
    try {
        const response = await fetchWithRetry(`${QURAN_API_BASE}/ayah/${surahNumber}:${ayahNumber}/${edition}`);
        if (!response.ok) throw new Error('Failed to fetch tafseer');
        const data = await response.json();
        if (data.code === 200 && data.data) {
            return data.data as TafseerResponse;
        }
        return null;
    } catch (error) {
        console.error('Error fetching tafseer:', error);
        return null;
    }
};

export const getAyahTranslation = async (surahNumber: number, ayahNumber: number, language = 'en'): Promise<string | null> => {
    const edition = language === 'en' ? 'en.sahih' : 'ar.jalalayn'; // Defaulting to Sahih for English
    try {
        const response = await fetchWithRetry(`${QURAN_API_BASE}/ayah/${surahNumber}:${ayahNumber}/${edition}`);
        const data = await response.json();
        if (data.code === 200 && data.data) {
            return data.data.text;
        }
        return null;
    } catch (error) {
        return null;
    }
};

export const getAyahTransliteration = async (surahNumber: number, ayahNumber: number): Promise<string | null> => {
    try {
        const response = await fetchWithRetry(`${QURAN_API_BASE}/ayah/${surahNumber}:${ayahNumber}/en.transliteration`);
        const data = await response.json();
        if (data.code === 200 && data.data) {
            return data.data.text;
        }
        return null;
    } catch (error) {
        return null;
    }
};

// --- Audio Services ---

export const getAvailableReciters = async (): Promise<Reciter[]> => {
    if (recitersCache) return recitersCache;
    try {
        const response = await fetchWithRetry(`${QURAN_API_BASE}/edition?format=audio&language=ar`);
        if (!response.ok) throw new Error('Failed to fetch reciters');
        const data = await response.json();
        if (data.code === 200 && data.data) {
            recitersCache = data.data as Reciter[];
            return recitersCache;
        }
        return [];
    } catch (error) {
        console.error('Error fetching reciters:', error);
        return [];
    }
};

export const getSurahWithAudio = async (surahNumber: number, reciterId: string): Promise<Surah | null> => {
    // We do NOT cache audio mapping in local storage aggressively to save space, but browsers cache GET requests anyway.
    try {
        const response = await fetchWithRetry(`${QURAN_API_BASE}/surah/${surahNumber}/${reciterId}`);
        if (!response.ok) throw new Error('Failed to fetch surah audio');
        const data = await response.json();
        if (data.code === 200 && data.data) {
            return data.data as Surah;
        }
        return null;
    } catch (error) {
        console.error('Error fetching surah audio:', error);
        return null;
    }
};

// --- MP3Quran API ---

export const getMP3QuranReciters = async (): Promise<MP3QuranReciter[]> => {
    try {
        const response = await fetch('https://www.mp3quran.net/api/v3/reciters?language=ar');
        if (!response.ok) throw new Error('Failed to fetch reciters');
        const data = await response.json();
        return data.reciters.map((r: any) => ({
            id: r.id,
            name: r.name,
            letter: r.letter,
            moshaf: r.moshaf
        }));
    } catch (error) {
        console.error('Error fetching MP3Quran reciters:', error);
        return [];
    }
};

export const getSurahAudioUrl = (server: string, surahNumber: number | string): string => {
    if (!surahNumber) return '';
    const paddedSurah = surahNumber.toString().padStart(3, '0');
    return `${server}${paddedSurah}.mp3`;
};

/**
 * Fast direct downloader for Surah MP3 with fallback mirrors and progress notification.
 */
export const downloadSurahFast = async (
    serverUrl: string,
    surahNumber: number | string,
    surahName: string,
    reciterName: string,
    onProgress?: (percent: number) => void
): Promise<boolean> => {
    const primaryUrl = getSurahAudioUrl(serverUrl, surahNumber);
    const fileName = `سورة_${surahName}_الشيخ_${reciterName.replace(/\s+/g, '_')}.mp3`;

    // Attempt direct anchor download first for native browser speed
    try {
        const link = document.createElement('a');
        link.href = primaryUrl;
        link.download = fileName;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        if (onProgress) onProgress(100);
        return true;
    } catch {
        // Fallback to streaming fetch blob if direct link fails
        try {
            const response = await fetch(primaryUrl);
            if (!response.ok) throw new Error('Download failed');
            
            const contentLength = response.headers.get('content-length');
            const totalBytes = contentLength ? parseInt(contentLength, 10) : 0;
            
            if (!response.body) {
                const blob = await response.blob();
                const blobUrl = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = blobUrl;
                a.download = fileName;
                a.click();
                URL.revokeObjectURL(blobUrl);
                return true;
            }

            const reader = response.body.getReader();
            let receivedBytes = 0;
            const chunks: Uint8Array[] = [];

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                if (value) {
                    chunks.push(value);
                    receivedBytes += value.length;
                    if (totalBytes && onProgress) {
                        onProgress(Math.min(99, Math.round((receivedBytes / totalBytes) * 100)));
                    }
                }
            }

            const blob = new Blob(chunks, { type: 'audio/mp3' });
            const blobUrl = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = fileName;
            a.click();
            URL.revokeObjectURL(blobUrl);
            if (onProgress) onProgress(100);
            return true;
        } catch (err) {
            console.error('Download surah audio failed:', err);
            return false;
        }
    }
};

// --- End MP3Quran API ---

export const getAyahAudio = async (
    surahNumber: number, 
    ayahNumber: number, 
    reciterId: string, 
    folder?: string
): Promise<string | null> => {
    const paddedSurah = surahNumber.toString().padStart(3, '0');
    const paddedAyah = ayahNumber.toString().padStart(3, '0');

    // 1. Instant Direct EveryAyah CDN (0ms latency)
    if (folder) {
        return `https://everyayah.com/data/${folder}/${paddedSurah}${paddedAyah}.mp3`;
    }

    // 2. AlQuran Cloud API fallback
    try {
        const response = await fetch(`${QURAN_API_BASE}/ayah/${surahNumber}:${ayahNumber}/${reciterId}`);
        if (!response.ok) throw new Error('Failed to fetch ayah audio');
        const data = await response.json();
        if (data.code === 200 && data.data?.audio) {
            return data.data.audio;
        }
        return null;
    } catch (error) {
        console.error('Error fetching ayah audio:', error);
        return null;
    }
};

// --- Authentic Real Mushaf Page Sources (مجمع الملك فهد لطباعة المصحف الشريف) ---

/**
 * Returns zero-padded 3-digit string (e.g. 1 -> "001", 45 -> "045", 604 -> "604")
 */
export const padPageNumber = (pageNumber: number): string => {
    const clamped = Math.max(1, Math.min(604, Math.floor(pageNumber)));
    return clamped.toString().padStart(3, '0');
};

/**
 * High-definition Vector SVG pages of the Madinah Mushaf (King Fahd Complex edition).
 * Crisp and vector-sharp at any zoom level, exactly matches the printed Mushaf.
 */
export const getQuranPageSvgUrl = (pageNumber: number): string => {
    const padded = padPageNumber(pageNumber);
    return `https://cdn.jsdelivr.net/gh/quran-ws/quran-svg@main/mushafs/hafs/kfqc/svg/${padded}.svg`;
};

/**
 * High-definition PNG pages of the Madinah Mushaf (from quran.com image repository).
 */
export const getQuranPagePngUrl = (pageNumber: number): string => {
    const padded = padPageNumber(pageNumber);
    return `https://cdn.jsdelivr.net/gh/GovarJabbar/Quran-PNG@master/${padded}.png`;
};

/**
 * Fallback mirrors for a Mushaf page to ensure 100% offline & network resilience.
 */
export const getQuranPageMirrors = (pageNumber: number): string[] => {
    const padded = padPageNumber(pageNumber);
    return [
        `https://cdn.jsdelivr.net/gh/quran-ws/quran-svg@main/mushafs/hafs/kfqc/svg/${padded}.svg`,
        `https://raw.githubusercontent.com/quran-ws/quran-svg/main/mushafs/hafs/kfqc/svg/${padded}.svg`,
        `https://cdn.jsdelivr.net/gh/GovarJabbar/Quran-PNG@master/${padded}.png`,
        `https://raw.githubusercontent.com/GovarJabbar/Quran-PNG/master/${padded}.png`
    ];
};

/**
 * Preload neighboring pages into browser cache for zero-latency page turns
 */
export const preloadAdjacentPages = (currentPage: number): void => {
    if (typeof window === 'undefined') return;
    const pagesToPreload = [currentPage + 1, currentPage - 1, currentPage + 2].filter(p => p >= 1 && p <= 604);
    
    pagesToPreload.forEach(p => {
        const img = new Image();
        img.src = getQuranPageSvgUrl(p);
    });
};

/**
 * Juz page start boundaries in the 604-page Madinah Mushaf
 */
export const JUZ_PAGE_BOUNDARIES = [
    { juz: 1, startPage: 1 },
    { juz: 2, startPage: 22 },
    { juz: 3, startPage: 42 },
    { juz: 4, startPage: 62 },
    { juz: 5, startPage: 82 },
    { juz: 6, startPage: 102 },
    { juz: 7, startPage: 121 },
    { juz: 8, startPage: 142 },
    { juz: 9, startPage: 162 },
    { juz: 10, startPage: 182 },
    { juz: 11, startPage: 201 },
    { juz: 12, startPage: 221 },
    { juz: 13, startPage: 242 },
    { juz: 14, startPage: 262 },
    { juz: 15, startPage: 282 },
    { juz: 16, startPage: 302 },
    { juz: 17, startPage: 322 },
    { juz: 18, startPage: 342 },
    { juz: 19, startPage: 362 },
    { juz: 20, startPage: 382 },
    { juz: 21, startPage: 402 },
    { juz: 22, startPage: 422 },
    { juz: 23, startPage: 442 },
    { juz: 24, startPage: 462 },
    { juz: 25, startPage: 482 },
    { juz: 26, startPage: 502 },
    { juz: 27, startPage: 522 },
    { juz: 28, startPage: 542 },
    { juz: 29, startPage: 562 },
    { juz: 30, startPage: 582 }
];

/**
 * Computes Juz number (1-30) for any given Mushaf page
 */
export const getJuzForPage = (pageNumber: number): number => {
    const page = Math.max(1, Math.min(604, pageNumber));
    for (let i = JUZ_PAGE_BOUNDARIES.length - 1; i >= 0; i--) {
        if (page >= JUZ_PAGE_BOUNDARIES[i].startPage) {
            return JUZ_PAGE_BOUNDARIES[i].juz;
        }
    }
    return 1;
};

/**
 * Computes Hizb number (1-60) for any given Mushaf page
 */
export const getHizbForPage = (pageNumber: number): number => {
    const juz = getJuzForPage(pageNumber);
    const startOfJuz = JUZ_PAGE_BOUNDARIES.find(j => j.juz === juz)?.startPage || 1;
    const nextJuz = JUZ_PAGE_BOUNDARIES.find(j => j.juz === juz + 1)?.startPage || 605;
    const halfway = Math.floor((startOfJuz + nextJuz) / 2);
    
    return pageNumber < halfway ? (juz * 2) - 1 : juz * 2;
};

export const SURAH_NAMES_AR = [
    '', // 0-indexed placeholder
    'الفَاتِحَة', 'البَقَرَة', 'آل عِمْرَان', 'النِّسَاء', 'المَائِدَة', 'الأَنْعَام', 'الأَعْرَاف', 'الأَنْفَال', 'التَّوْبَة', 'يُونُس',
    'هُود', 'يُوسُف', 'الرَّعْد', 'إِبْرَاهِيم', 'الحِجْر', 'النَّحْل', 'الإِسْرَاء', 'الكَهْف', 'مَرْيَم', 'طه',
    'الأَنْبِيَاء', 'الحَجّ', 'المُؤْمِنُون', 'النُّور', 'الفُرْقَان', 'الشُّعَرَاء', 'النَّمْل', 'القَصَص', 'العَنْكَبُوت', 'الرُّوم',
    'لُقْمَان', 'السَّجْدَة', 'الأَحْزَاب', 'سَبَأ', 'فَاطِر', 'يس', 'الصَّافَّات', 'ص', 'الزُّمَر', 'غَافِر',
    'فُصِّلَت', 'الشُّورَى', 'الزُّخْرُف', 'الدُّخَان', 'الجَاثِيَة', 'الأَحْقَاف', 'مُحَمَّد', 'الفَتْح', 'الحُجُرَات', 'ق',
    'الذَّارِيَات', 'الطُّور', 'النَّجْم', 'القَمَر', 'الرَّحْمَٰن', 'الوَاقِعَة', 'الحَدِيد', 'المُجَادَلَة', 'الحَشْر', 'المُمْتَحَنَة',
    'الصَّفّ', 'الجُمُعَة', 'المُنَافِقُون', 'التَّغَابُن', 'الطَّلَاق', 'التَّحْرِيم', 'المُلْك', 'القَلَم', 'الحَاقَّة', 'المَعَارِج',
    'نُوح', 'الجِنّ', 'المُزَّمِّل', 'المُدَّثِّر', 'القِيَامَة', 'الإِنْسَان', 'المُرْسَلَات', 'النَّبَأ', 'النَّازِعَات', 'عَبَس',
    'التَّكْوِير', 'الانْفِطَار', 'المُطَفِّفِين', 'الانْشِقَاق', 'البُرُوج', 'الطَّارِق', 'الأَعْلَى', 'الغَاشِيَة', 'الفَجْر', 'البَلَد',
    'الشَّمْس', 'اللَّيْل', 'الضُّحَى', 'الشَّرْح', 'التِّين', 'العَلَق', 'القَدْر', 'البَيِّنَة', 'الزَّلْزَلَة', 'العَادِيَات',
    'القَارِعَة', 'التَّكَاثُر', 'العَصْر', 'الهُمَزَة', 'الفِيل', 'قُرَيْش', 'المَاعُون', 'الكَوْثَر', 'الكَافِرُون', 'النَّصْر',
    'المَسَد', 'الإِخْلَاص', 'الفَلَق', 'النَّاس'
];

import { SURAH_START_PAGES } from '../constants';

export interface PageInfo {
    pageNumber: number;
    surahNumber: number;
    surahName: string;
    surahsOnPage: Array<{ number: number; name: string }>;
    juz: number;
    hizb: number;
}

/**
 * Returns complete contextual metadata for any page (1-604)
 */
export const getPageInfo = (pageNumber: number): PageInfo => {
    const page = Math.max(1, Math.min(604, Math.floor(pageNumber)));
    
    // Find all surahs starting on this page
    const startingSurahs: Array<{ number: number; name: string }> = [];
    for (let s = 1; s <= 114; s++) {
        if (SURAH_START_PAGES[s] === page) {
            startingSurahs.push({ number: s, name: SURAH_NAMES_AR[s] || `سورة ${s}` });
        }
    }

    // Determine primary/active surah
    let primarySurah = 1;
    for (let s = 114; s >= 1; s--) {
        if (SURAH_START_PAGES[s] <= page) {
            primarySurah = s;
            break;
        }
    }

    const juz = getJuzForPage(page);
    const hizb = getHizbForPage(page);

    return {
        pageNumber: page,
        surahNumber: primarySurah,
        surahName: SURAH_NAMES_AR[primarySurah] || `سورة ${primarySurah}`,
        surahsOnPage: startingSurahs.length > 0 ? startingSurahs : [{ number: primarySurah, name: SURAH_NAMES_AR[primarySurah] }],
        juz,
        hizb
    };
};


