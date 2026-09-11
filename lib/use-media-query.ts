"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Subscribes to a media query without setState-in-effect. Returns `false`
 * during SSR and the first client render, so anything gated on it mounts only
 * once the real value is known.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );

  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);
  const getServerSnapshot = useCallback(() => false, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
