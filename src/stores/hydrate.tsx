'use client';
import { useEffect } from 'react';
import { useCart } from './cart';
import { useLearn } from './learn';

/** The persisted stores skip hydration on the server so server and client markup match. Rehydrate once in the browser. */
export function StoreHydrator() {
  useEffect(() => {
    void useCart.persist.rehydrate();
    void useLearn.persist.rehydrate();
  }, []);
  return null;
}
