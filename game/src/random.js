// Gobble Dash — seeded randomness. The live game uses Math.random; a
// ?seed=N URL parameter swaps in a mulberry32 stream so screenshots and
// play-tests are reproducible. Nothing else in the game rolls dice.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Roller {
  constructor(seed) {
    this.random = seed === null || seed === undefined ? Math.random : mulberry32(seed);
  }
  /** Float in [min, max). */
  range(min, max) {
    return min + this.random() * (max - min);
  }
  /** Integer in [min, max]. */
  int(min, max) {
    return Math.floor(this.range(min, max + 1));
  }
  /** True with probability p. */
  chance(p) {
    return this.random() < p;
  }
  /** Pick one element of an array. */
  pick(list) {
    return list[Math.floor(this.random() * list.length)];
  }
}
