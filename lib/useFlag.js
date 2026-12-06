'use client';

import { useSyncExternalStore } from 'react';
import { store, subscribe } from './store';

/**
 * Subscribe a component to one discrete flag of the shared store.
 * `serverValue` is what the server render (and hydration) sees.
 */
export function useFlag(key, serverValue = false) {
  return useSyncExternalStore(
    (cb) => subscribe((k) => k === key && cb()),
    () => store[key],
    () => serverValue
  );
}
