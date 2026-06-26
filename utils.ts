import { Tab } from './types';

/**
 * Formats a number based on the selected number system (Arabic or English)
 * @param num The number to format
 * @param system The number system to use ('ar' or 'en')
 * @returns Formatted number string
 */
export const formatNumber = (num: number | string, system: 'ar' | 'en' = 'en'): string => {
    const n = num.toString();
    if (system === 'en') return n;

    const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return n.replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
};

/**
 * Utility to combine class names
 */
export function cn(...classes: (string | undefined | boolean | null)[]) {
    return classes.filter(Boolean).join(' ');
}
