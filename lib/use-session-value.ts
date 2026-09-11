"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Reads a sessionStorage key without setState-in-effect. Returns null during
 * SSR and the first client render, then the stored value.
 *
 * The value is never written back, so there is nothing to subscribe to — the
 * subscribe callback is a no-op.
 */
export function useSessionValue(key: string): string | null {
  const subscribe = useCallback(() => () => {}, []);

  const getSnapshot = useCallback(() => {
    try {
      return sessionStorage.getItem(key);
    } catch {
      // Private mode or blocked storage.
      return null;
    }
  }, [key]);

  const getServerSnapshot = useCallback(() => null, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
