// Test helpers: a fixed randomness source and a small test woordenlijst,
// so every ronde in a test is reproducible and independent of the real data.

function vasteRandom(seed = 1) {
  // mulberry32: tiny deterministic PRNG returning numbers in [0, 1)
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function w(woord, klanken) {
  return { woord, klanken, plaatje: woord + '.png' };
}

const testWoordenlijst = {
  levels: [
    {
      level: 1,
      afleiders: 0,
      woorden: [
        w('kat', ['k', 'a', 't']),
        w('vis', ['v', 'i', 's']),
        w('bal', ['b', 'a', 'l']),
        w('bus', ['b', 'u', 's']),
        w('pen', ['p', 'e', 'n']),
        w('pet', ['p', 'e', 't']),
        w('mes', ['m', 'e', 's']),
        w('bel', ['b', 'e', 'l']),
        w('zon', ['z', 'o', 'n']),
        w('bed', ['b', 'e', 'd']),
        w('pop', ['p', 'o', 'p']),
      ],
    },
    {
      level: 2,
      afleiders: 0,
      woorden: [
        w('maan', ['m', 'aa', 'n']),
        w('boom', ['b', 'oo', 'm']),
        w('vuur', ['v', 'uu', 'r']),
      ],
    },
  ],
};

module.exports = { vasteRandom, testWoordenlijst };
