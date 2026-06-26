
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
        console.warn("Storage full or error", e);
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

// --- End MP3Quran API ---

export const getAyahAudio = async (surahNumber: number, ayahNumber: number, reciterId: string): Promise<string | null> => {
    try {
        const response = await fetch(`${QURAN_API_BASE}/ayah/${surahNumber}:${ayahNumber}/${reciterId}`);
        if (!response.ok) throw new Error('Failed to fetch ayah audio');
        const data = await response.json();
        if (data.code === 200 && data.data) {
            return data.data.audio;
        }
        return null;
    } catch (error) {
        console.error('Error fetching ayah audio:', error);
        return null;
    }
};
