'use client';
import { useEffect } from 'react';
import { useCart } from './cart';
import { useLearn } from './learn';

/** The persisted stores skip hydration on the server so server and client markup match. Rehydrate once in the browser. */
export function StoreHydrator() {
  useEffect(() => {
    void useCart.persist.rehydrate();
    void (async () => {
      await useLearn.persist.rehydrate();
      if (!useLearn.getState().owned.length) return;
      // The server decides what plays. Drop courses it no longer recognises (access reset, cookies cleared, edited storage).
      const r = await fetch('/api/video/access', { cache: 'no-store' }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
      if (Array.isArray(r?.owned)) useLearn.getState().setOwned(r.owned);
    })();
  }, []);
  return null;
}
