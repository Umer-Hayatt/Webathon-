/**
 * Tiny shared state between the GSAP timelines and React.
 * Continuous values are mutated directly (no re-renders); discrete flags
 * go through setFlag/subscribe and are read in React with useFlag().
 */
const listeners = new Set();

export const store = {
  progress: 0, // 0 → 1 across the pinned story

  // discrete flags
  openingDone: false,
  journeyReady: false,
  revealed: false,
  tone: 'dark', // 'dark' | 'light' — background under the navbar / scrollbar
  storyDone: false, // story played through and was unpinned (hero is now the page top)
  pastStory: false, // scrolled past the pinned story into the page sections

  lenis: null,
  journeyTrigger: null,
  skip: null, // set by the story: jump to the landing section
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
