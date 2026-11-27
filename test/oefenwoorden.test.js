const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakSpel } = require('../js/spel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { vasteRandom, kiesNieuweSpeler, speelWoord } = require('./helpers.js');

// Levels 1 and 2 each hold 10 short woorden with distinct klanken: "b1at", "d1at", ... and "b2at", ...
function woordenlijst() {
  const levels = [];
  for (const n of [1, 2]) {
    const woorden = ['b', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'p'].map((b) => [b + n, 'a', 't']);
    levels.push({ level: n, afleiders: 0, woorden: woorden.map((k) => ({ woord: k.join(''), klanken: k, plaatje: 'x.png' })) });
  }
  return { levels };
}

const levelVan = (woord) => Number(woord[1]);
const oefenwoorden = (spel) => spel.toestand().speler.oefenwoorden;

function startSpel(opslag = maakGeheugenOpslag(), seed = 1) {
  return maakSpel({ woordenlijst: woordenlijst(), opslag, random: vasteRandom(seed) });
}

// Play a whole ronde. A woord is a fout (right on the second try) when it is listed in `fout`,
// or, when `fout` is a number, when it is one of the ronde's first `fout` woorden. All other
// woorden, and the herhaalstapel, are right first time. Returns the ronde's woorden in order.
function speelRonde(spel, level, fout = []) {
  spel.startRonde(level);
  const gespeeld = [];
  while (spel.toestand().fase === 'woord' && !spel.toestand().inHerhaalstapel) {
    const woord = spel.toestand().woord.tekst;
    gespeeld.push(woord);
    const isFout = typeof fout === 'number' ? gespeeld.length <= fout : fout.includes(woord);
    speelWoord(spel, isFout ? 'tweede-keer-goed' : 'goed');
  }
  while (spel.toestand().fase === 'woord') speelWoord(spel, 'goed');
  return gespeeld;
}

// Sam has played one ronde in which her first `aantal` woorden were fouten. Returns those fouten.
function spelerMetFouten(spel, aantal) {
  kiesNieuweSpeler(spel);
  return speelRonde(spel, 1, aantal).slice(0, aantal);
}

test('every fout becomes an oefenwoord and opens the next ronde', () => {
  const spel = startSpel();
  const [fout] = spelerMetFouten(spel, 1);
  assert.deepEqual(oefenwoorden(spel), [fout]);
  assert.equal(speelRonde(spel, 1)[0], fout);
});

test('at most 3 oefenwoorden open a ronde, oldest first, and no woord appears twice', () => {
  const spel = startSpel();
  const fouten = spelerMetFouten(spel, 5);
  assert.deepEqual(oefenwoorden(spel), fouten);

  const volgende = speelRonde(spel, 1);
  assert.deepEqual(volgende.slice(0, 3), fouten.slice(0, 3));
  assert.equal(volgende.length, 8);
  assert.equal(new Set(volgende).size, 8);
});

test('oefenwoorden from any level come back, also when playing another level', () => {
  const spel = startSpel();
  const [fout] = spelerMetFouten(spel, 1); // one fout still unlocks level 2

  const level2 = speelRonde(spel, 2);
  assert.equal(level2[0], fout);
  assert.equal(levelVan(fout), 1);
  assert.ok(level2.slice(1).every((w) => levelVan(w) === 2));
});

test('an oefenwoord leaves after being right twice in a row on the first try', () => {
  const spel = startSpel();
  const [fout] = spelerMetFouten(spel, 1);

  speelRonde(spel, 1); // right once
  assert.deepEqual(oefenwoorden(spel), [fout]);
  speelRonde(spel, 1); // right twice: learned
  assert.deepEqual(oefenwoorden(spel), []);
});

test('a fout on an oefenwoord resets its streak to zero', () => {
  const spel = startSpel();
  const [fout] = spelerMetFouten(spel, 1);

  speelRonde(spel, 1); // right once
  speelRonde(spel, 1, [fout]); // wrong again: back to zero
  speelRonde(spel, 1); // right once
  assert.deepEqual(oefenwoorden(spel), [fout]);
  speelRonde(spel, 1); // right twice
  assert.deepEqual(oefenwoorden(spel), []);
});

test('the herhaalstapel does not change oefenwoorden', () => {
  const spel = startSpel();
  const [fout] = spelerMetFouten(spel, 1);
  // That ronde's herhaalstapel had the fout right; it is still an oefenwoord with no streak:
  speelRonde(spel, 1);
  assert.deepEqual(oefenwoorden(spel), [fout]);
});

test('oefenwoorden are kept per speler and survive a reload', () => {
  const opslag = maakGeheugenOpslag();
  const spel = startSpel(opslag);
  const [fout] = spelerMetFouten(spel, 1);
  const sam = spel.toestand().speler.id;
  const daan = kiesNieuweSpeler(spel, 'Daan');

  const weerOpen = startSpel(opslag, 7);
  weerOpen.kiesSpeler(sam);
  assert.deepEqual(oefenwoorden(weerOpen), [fout]);
  assert.equal(speelRonde(weerOpen, 1)[0], fout);
  weerOpen.kiesSpeler(daan);
  assert.deepEqual(oefenwoorden(weerOpen), []);
});

test('an oefenwoord that goes wrong again keeps its place in the queue', () => {
  const spel = startSpel();
  const [eerste, tweede] = spelerMetFouten(spel, 2);
  speelRonde(spel, 1, [eerste]); // the oldest goes wrong again
  assert.deepEqual(oefenwoorden(spel), [eerste, tweede]);
});

test('a woord that is in two levels still appears only once in a ronde', () => {
  // Level 2 also holds copies of all level-1 woorden, like level 4 reuses woorden from levels 1 to 3.
  const lijst = woordenlijst();
  lijst.levels[1].woorden.push(...lijst.levels[0].woorden.map((w) => ({ ...w })));
  const spel = maakSpel({ woordenlijst: lijst, opslag: maakGeheugenOpslag(), random: vasteRandom(3) });
  kiesNieuweSpeler(spel);
  const [fout] = speelRonde(spel, 1, 1).slice(0, 1); // one fout: an oefenwoord, and level 2 opens
  assert.deepEqual(oefenwoorden(spel), [fout]);

  for (let i = 0; i < 5; i++) {
    for (const level of [1, 2]) {
      const ronde = speelRonde(spel, level, [fout]); // keeps it an oefenwoord
      assert.equal(ronde.filter((w) => w === fout).length, 1, `level ${level}, ronde ${i}: ${ronde}`);
    }
  }
});
