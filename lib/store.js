/**
 * Tiny shared state for the home page (Lenis handle + a few flags).
 * Flags go through setFlag/subscribe and are read in React with useFlag().
 */
const listeners = new Set();

export const store = {
  ready: false, // Lenis is running (the scroll rail starts following it)
  pastHero: false, // scrolled past the hero: the navbar gets a solid bar

  lenis: null,
};

export function setFlag(key, value) {
  if (store[key] === value) return;
  store[key] = value;
  listeners.forEach((fn) => fn(key, value));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
