// Workspace theme preference. Stored per device in localStorage; "system" follows
// the OS setting live. The resolved value is written to <html data-app-theme>.

export type ThemePref = "dark" | "light" | "system";

const KEY = "nm-theme";
const DEFAULT: ThemePref = "light";
const listeners = new Set<() => void>();

function read(): ThemePref {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" || v === "system" ? v : DEFAULT;
  } catch {
    return DEFAULT; // storage blocked
  }
}

const systemLight = () => window.matchMedia("(prefers-color-scheme: light)").matches;

export function applyTheme(pref: ThemePref = read()) {
  const resolved = pref === "system" ? (systemLight() ? "light" : "dark") : pref;
  document.documentElement.dataset.appTheme = resolved;
}

export function setTheme(pref: ThemePref) {
  try {
    localStorage.setItem(KEY, pref);
  } catch {
    // Not persisted, but still applied for this visit.
  }
  current = pref;
  applyTheme(pref);
  listeners.forEach((l) => l());
}

let current: ThemePref | null = null;

/** For useSyncExternalStore. */
export const themeStore = {
  subscribe(cb: () => void) {
    listeners.add(cb);
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const onOs = () => {
      if (themeStore.get() === "system") applyTheme("system");
      cb();
    };
    mq.addEventListener("change", onOs);
    return () => {
      listeners.delete(cb);
      mq.removeEventListener("change", onOs);
    };
  },
  get: (): ThemePref => (current ??= read()),
  getServer: (): ThemePref => DEFAULT,
};

/**
 * Inline script for the first paint, so a dark-theme user never sees a light flash.
 * Kept tiny and self-contained because it runs before any bundle loads.
 */
export const themeBootScript = `try{var p=localStorage.getItem("${KEY}")||"${DEFAULT}";if(p==="system")p=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";document.documentElement.dataset.appTheme=p==="dark"?"dark":"light"}catch(e){}`;
