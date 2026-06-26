// FIX: Import `React` to make the `React` namespace available for types used in the function signature.
import React, { useState, useEffect } from 'react';

function useLocalStorage<T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
    const [storedValue, setStoredValue] = useState<T>(() => {
        if (typeof window === 'undefined') {
            return initialValue;
        }
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error(error);
            return initialValue;
        }
    });

    useEffect(() => {
        try {
            if (typeof window !== 'undefined') {
                const valueToStore = JSON.stringify(storedValue);
                const currentItem = window.localStorage.getItem(key);
                if (currentItem !== valueToStore) {
                    window.localStorage.setItem(key, valueToStore);
                    window.dispatchEvent(new CustomEvent('local-storage-update', { detail: { key, value: storedValue } }));
                }
            }
        } catch (error) {
            console.warn(`[LocalStorage] Error saving key "${key}":`, error);
            if (error instanceof DOMException && (
                error.name === 'QuotaExceededError' ||
                error.name === 'NS_ERROR_DOM_QUOTA_REACHED'
            )) {
                console.error(`[LocalStorage] Quota exceeded for key "${key}". Some data might not be persisted.`);
                window.dispatchEvent(new CustomEvent('localStorageQuotaExceeded', { detail: { key } }));
            }
        }
    }, [key, storedValue]);

    useEffect(() => {
        const handleSync = (e: Event) => {
            const customEvent = e as CustomEvent;
            if (customEvent.detail && customEvent.detail.key === key) {
                const newValueStr = JSON.stringify(customEvent.detail.value);
                const oldValueStr = JSON.stringify(storedValue);
                if (newValueStr !== oldValueStr) {
                    setStoredValue(customEvent.detail.value);
                }
            }
        };

        const handleStorage = (e: StorageEvent) => {
            if (e.key === key && e.newValue !== null) {
                try {
                    const parsed = JSON.parse(e.newValue);
                    const newValueStr = JSON.stringify(parsed);
                    const oldValueStr = JSON.stringify(storedValue);
                    if (newValueStr !== oldValueStr) {
                        setStoredValue(parsed);
                    }
                } catch (err) {
                    // Ignore
                }
            }
        };

        window.addEventListener('local-storage-update', handleSync);
        window.addEventListener('storage', handleStorage);
        return () => {
            window.removeEventListener('local-storage-update', handleSync);
            window.removeEventListener('storage', handleStorage);
        };
    }, [key, storedValue]);

    return [storedValue, setStoredValue];
}

export default useLocalStorage;