import { App as CapacitorApp } from '@capacitor/app';

export type BackActionHandler = () => boolean | void | Promise<boolean | void>;

interface RegisteredHandler {
  id: string;
  handler: BackActionHandler;
  priority: number; // Higher number = higher priority
  timestamp: number;
}

class NavigationManager {
  private handlers: RegisteredHandler[] = [];
  private lastBackPressTime = 0;
  private isInitialized = false;
  private onRootBackCallback: (() => boolean | void) | null = null;
  private exitToastCallback: ((message: string) => void) | null = null;

  /**
   * Register a back button handler.
   * Handlers with higher priority or registered more recently are called first.
   */
  public register(id: string, handler: BackActionHandler, priority = 10): () => void {
    // Remove if already exists with same id
    this.unregister(id);

    this.handlers.push({
      id,
      handler,
      priority,
      timestamp: Date.now()
    });

    // Sort by priority (descending), then by timestamp (descending)
    this.handlers.sort((a, b) => {
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }
      return b.timestamp - a.timestamp;
    });

    // Return unregister cleanup function
    return () => this.unregister(id);
  }

  public unregister(id: string) {
    this.handlers = this.handlers.filter(h => h.id !== id);
  }

  /**
   * Main dispatch when hardware back button or browser back is pressed
   */
  public async handleBack(): Promise<boolean> {
    // 1. Check registered modal / view handlers in LIFO priority order
    if (this.handlers.length > 0) {
      const top = this.handlers[0];
      try {
        const result = await top.handler();
        // If result is explicitly false, continue to next handler, otherwise consider handled
        if (result !== false) {
          return true;
        }
      } catch (err) {
        console.error(`Error executing back handler for ${top.id}:`, err);
        this.unregister(top.id);
        return true;
      }
    }

    // 2. If no inner handler caught it, run the root navigation handler (e.g. switch to home tab)
    if (this.onRootBackCallback) {
      const handled = this.onRootBackCallback();
      if (handled) return true;
    }

    // 3. User is at root home screen: handle double-press to exit app
    const now = Date.now();
    if (now - this.lastBackPressTime < 2500) {
      // Exit App
      try {
        CapacitorApp.exitApp();
      } catch {
        // In browser, nothing to do
      }
      return true;
    } else {
      this.lastBackPressTime = now;
      if (this.exitToastCallback) {
        this.exitToastCallback('اضغط مرة أخرى للخروج من التطبيق');
      }
      return true;
    }
  }

  /**
   * Initialize native back button listener & browser history synchronization
   */
  public init(
    onRootBack: () => boolean | void,
    onExitToast?: (message: string) => void
  ) {
    if (this.isInitialized) {
      this.onRootBackCallback = onRootBack;
      if (onExitToast) this.exitToastCallback = onExitToast;
      return;
    }

    this.isInitialized = true;
    this.onRootBackCallback = onRootBack;
    if (onExitToast) this.exitToastCallback = onExitToast;

    // 1. Capacitor Native Back Button (Android hardware button)
    try {
      CapacitorApp.addListener('backButton', async ({ canGoBack }) => {
        await this.handleBack();
      });
    } catch (e) {
      // Running in standard web browser
    }

    // 2. Web / PWA browser history popstate integration
    if (typeof window !== 'undefined') {
      window.addEventListener('popstate', async (event) => {
        // Prevent default browser back from leaving if we have active modals/views
        if (this.handlers.length > 0) {
          event.preventDefault();
          window.history.pushState(null, '', window.location.href);
          await this.handleBack();
        }
      });
    }
  }

  /**
   * Push a history entry whenever a modal/subview opens so browser gesture back works
   */
  public pushState(title = '') {
    if (typeof window !== 'undefined' && window.history) {
      try {
        window.history.pushState({ ajarTime: Date.now() }, title, window.location.href);
      } catch {
        // Ignore
      }
    }
  }
}

export const navigationManager = new NavigationManager();
