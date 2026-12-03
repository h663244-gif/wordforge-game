// Seeded randomness for WordForge: the same seed always deals the same
// game, so a screenshot can be retaken exactly. Seed comes from ?seed=
// in the page URL, or the default below.

const DEFAULT_SEED = 7;

// mulberry32: a small, fast, seedable pseudo-random generator.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Read the seed from the page URL, falling back to the default.
function seedFromUrl() {
  try {
    const value = new URLSearchParams(window.location.search).get('seed');
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : DEFAULT_SEED;
  } catch {
    return DEFAULT_SEED;
  }
}

// A fresh generator for the current game.
function makeRandom() {
  return mulberry32(seedFromUrl());
}

// Shuffle a copy of an array with the given generator (Fisher-Yates).
function shuffled(array, random) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
