/**
 * Universal Haptic Feedback Utility for Ajar (آجر)
 * Provides Material 3 tactile sensations across mobile and desktop devices.
 */

export type HapticType = 'light' | 'selection' | 'medium' | 'heavy' | 'success' | 'warning' | 'tick' | 'error';

export const triggerHaptic = (type: HapticType | string = 'light') => {
  if (typeof window === 'undefined' || !('navigator' in window)) return;
  
  // Check if vibration is available
  if ('vibrate' in navigator && typeof navigator.vibrate === 'function') {
    try {
      switch (type) {
        case 'tick':
          navigator.vibrate(5);
          break;
        case 'light':
          navigator.vibrate(8);
          break;
        case 'selection':
          navigator.vibrate(12);
          break;
        case 'medium':
          navigator.vibrate(20);
          break;
        case 'heavy':
          navigator.vibrate(35);
          break;
        case 'success':
          navigator.vibrate([10, 40, 15]);
          break;
        case 'warning':
          navigator.vibrate([20, 50, 20]);
          break;
        case 'error':
          navigator.vibrate([30, 40, 30, 40, 30]);
          break;
        default:
          navigator.vibrate(10);
      }
    } catch {
      // Ignore vibration errors on unsupported/restricted browsers
    }
  }
};

export const triggerHapticFeedback = triggerHaptic;

export default triggerHaptic;
