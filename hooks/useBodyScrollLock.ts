import { useEffect } from 'react';

let lockCount = 0;

/**
 * Custom hook to lock body / background scroll when a modal, pop-up, or bottom sheet is open.
 * Supports multiple nested or simultaneous popups via reference counting.
 */
export function useBodyScrollLock(isLocked: boolean): void {
  useEffect(() => {
    if (!isLocked) return;

    lockCount++;
    if (lockCount === 1) {
      document.body.style.overflow = 'hidden';
      document.body.style.touchAction = 'none';
      
      // Also lock the inner custom scroll container in App root if present
      const scrollContainers = document.querySelectorAll('.custom-scroll, #root, #app-root');
      scrollContainers.forEach((container) => {
        if (container instanceof HTMLElement && !container.closest('.fixed')) {
          container.style.overflow = 'hidden';
        }
      });
    }

    return () => {
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) {
        document.body.style.overflow = '';
        document.body.style.touchAction = '';
        
        const scrollContainers = document.querySelectorAll('.custom-scroll, #root, #app-root');
        scrollContainers.forEach((container) => {
          if (container instanceof HTMLElement && !container.closest('.fixed')) {
            container.style.overflow = '';
          }
        });
      }
    };
  }, [isLocked]);
}
