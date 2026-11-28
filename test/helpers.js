// Test helpers: a fixed randomness source, a small test woordenlijst (so every ronde in a
// test is reproducible and independent of the real data), and ways to play a woord.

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

// Add a speler (with an animal) and choose them. Returns the speler's id.
function kiesNieuweSpeler(spel, naam = 'Sam') {
  const id = spel.voegSpelerToe(naam, 'uil');
  spel.kiesSpeler(id);
  return id;
}

// Tap free tegels showing these klanken, in this order.
function tik(spel, ...klanken) {
  for (const klank of klanken) {
    const tegel = spel.toestand().tegels.find((t) => t.klank === klank && !t.geplaatst);
    spel.plaatsTegel(tegel.id);
  }
}

// Play the current woord in one of three ways and move on:
// 'goed' (right first time), 'tweede-keer-goed' (a fout, right on the second try)
// or 'twee-keer-fout' (a fout, wrong twice, so the correct woord is shown).
// Works for 3-klank woorden with distinct klanken.
function speelWoord(spel, manier) {
  const klanken = spel.toestand().woord.klanken;
  const omgekeerd = [...klanken].reverse();
  if (manier === 'goed') {
    tik(spel, ...klanken);
  } else {
    tik(spel, ...omgekeerd);
    spel.drukOk();
    if (manier === 'tweede-keer-goed') tik(spel, klanken[0], klanken[2]);
    else tik(spel, omgekeerd[0], omgekeerd[2]);
  }
  spel.drukOk();
  spel.volgendWoord();
}

// A real data file from data/: strict JSON wrapped in `var NAAM = ...;` (ADR 0001).
function leesData(bestand) {
  const tekst = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'data', bestand), 'utf8');
  const begin = Math.min(...['{', '['].map((t) => tekst.indexOf(t)).filter((i) => i >= 0));
  const eind = Math.max(tekst.lastIndexOf('}'), tekst.lastIndexOf(']'));
  return JSON.parse(tekst.slice(begin, eind + 1));
}

// The parts of a som of two numbers (`a teken b = ?`), read from its regel.
function tweeGetallen(som) {
  const [a, teken, b] = som.regel;
  return { a: Number(a), teken, b: Number(b), antwoord: som.antwoord };
}

// An opslag that already holds `record` (a copy, so the test's own object stays as it is).
function opslagMet(record) {
  const { maakGeheugenOpslag } = require('../js/opslag.js');
  const opslag = maakGeheugenOpslag();
  if (record) opslag.bewaar(JSON.parse(JSON.stringify(record)));
  return opslag;
}

const idVan = (spel, naam) => spel.spelers().find((s) => s.naam === naam).id;

// Speler ids in the order they are made: 'id-1', 'id-2', ...
function telIds() {
  let n = 0;
  return () => 'id-' + ++n;
}

module.exports = { opslagMet, idVan, telIds, tweeGetallen, leesData, vasteRandom, testWoordenlijst, kiesNieuweSpeler, tik, speelWoord };
