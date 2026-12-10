// Seeded PRNG for the fx generators. Same seed, same stream, on every run and
// in every process. No Math.random, no clock.

export function makeRng(seed) {
  let state = (seed >>> 0) || 0x1a2b3c4d;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}

export function int(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}
