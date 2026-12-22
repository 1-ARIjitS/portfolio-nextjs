declare global {
  interface Window {
    /** Defined by Analytics.tsx when Google Analytics is switched on */
    gtag?: (command: "event", name: string, parameters?: Record<string, string>) => void;
  }
}

/** Counts something a visitor did that Google Analytics cannot see by itself. */
export const track = (name: string, parameters?: Record<string, string>) => window.gtag?.("event", name, parameters);
