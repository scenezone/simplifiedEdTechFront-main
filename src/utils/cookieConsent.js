import { useSyncExternalStore } from 'react';

/**
 * The visitor's answer to the cookie notice, kept for 180 days.
 * 'accepted' / 'rejected' cover optional storage only (the light or dark choice); null = not asked yet.
 */
const KEY = 'scholaris-cookie-choice';
const KEEP_MS = 180 * 24 * 60 * 60 * 1000;
const listeners = new Set();

export function readConsent() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    const fresh = saved && Date.now() - saved.at < KEEP_MS;
    return fresh && (saved.choice === 'accepted' || saved.choice === 'rejected') ? saved.choice : null;
  } catch {
    return null;
  }
}

export function saveConsent(choice) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ choice, at: Date.now() }));
  } catch {
    /* storage is blocked: the notice will ask again next time */
  }
  listeners.forEach((fn) => fn());
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useConsent = () => useSyncExternalStore(subscribe, readConsent);
