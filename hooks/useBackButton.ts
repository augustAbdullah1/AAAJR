import { useEffect, useRef } from 'react';
import { navigationManager, BackActionHandler } from '../services/navigationService';

/**
 * Hook to easily register a back-button action in any React component
 * @param id Unique identifier for the handler
 * @param isOpen Whether the sub-view/modal is currently open
 * @param onBack Callback to close or navigate back
 * @param priority Priority (higher = executed first, default 10)
 */
export function useBackButton(
  id: string,
  isOpen: boolean,
  onBack: BackActionHandler,
  priority = 10
) {
  const handlerRef = useRef(onBack);
  handlerRef.current = onBack;

  useEffect(() => {
    if (!isOpen) return;

    // Push history entry for browser back gesture compatibility
    navigationManager.pushState(id);

    // Register with navigation manager
    const unregister = navigationManager.register(
      id,
      () => handlerRef.current(),
      priority
    );

    return () => {
      unregister();
    };
  }, [id, isOpen, priority]);
}
