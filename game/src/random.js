// A tiny seeded random source so screenshot scenes and spawns can be reproduced.

export function makeRandom(seed) {
  let state = (seed * 2654435761) >>> 0;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function pickRandom(random, list) {
  return list[Math.floor(random() * list.length) % list.length];
}
