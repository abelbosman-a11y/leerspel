const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakSpel, AANTAL_LEVELS } = require('../js/spel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { vasteRandom, kiesNieuweSpeler, speelWoord } = require('./helpers.js');

// A woordenlijst with 3 short woorden in every level except the last, which has no woorden yet.
function woordenlijst() {
  const levels = [];
  for (let n = 1; n < AANTAL_LEVELS; n++) {
    const woorden = [['k' + n, 'a', 't'], ['v', 'i', 's' + n], ['b', 'o' + n, 'l']];
    levels.push({ level: n, afleiders: 0, woorden: woorden.map((k) => ({ woord: k.join(''), klanken: k, plaatje: 'x.png' })) });
  }
  return { levels };
}

function startSpel(opslag = maakGeheugenOpslag()) {
  return maakSpel({ woordenlijst: woordenlijst(), opslag, random: vasteRandom(1) });
}

// Play a whole ronde at this level: the given ways for its woorden, then the herhaalstapel right.
function speelRonde(spel, level, manieren = ['goed', 'goed', 'goed']) {
  spel.startRonde(level);
  for (const manier of manieren) speelWoord(spel, manier);
  while (spel.toestand().fase === 'woord') speelWoord(spel, 'goed');
  return spel.toestand();
}

function openLevels(spel) {
  return spel.levels().filter((l) => l.open).map((l) => l.nummer);
}

test('a new speler sees all 12 levels with only level 1 open, and level 1 reached', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  const levels = spel.levels();
  assert.equal(levels.length, AANTAL_LEVELS);
  assert.equal(AANTAL_LEVELS, 12);
  assert.deepEqual(openLevels(spel), [1]);
  assert.deepEqual(levels.filter((l) => l.bereikt).map((l) => l.nummer), [1]);
});

test('a locked level cannot be played', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  assert.throws(() => spel.startRonde(2));
});

test('a perfect ronde unlocks the next level, and the game continues straight into it', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  const einde = speelRonde(spel, 1);
  assert.equal(einde.nieuwLevel, 2);
  assert.equal(einde.doorNaarNieuwLevel, true);
  assert.deepEqual(openLevels(spel), [1, 2]);
  spel.startRonde(2);
  assert.equal(spel.toestand().level, 2);
});

test('one fout still unlocks, two fouten do not, and nothing is lost', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  assert.equal(speelRonde(spel, 1, ['twee-keer-fout', 'goed', 'twee-keer-fout']).nieuwLevel, null);
  assert.deepEqual(openLevels(spel), [1]);

  assert.equal(speelRonde(spel, 1, ['goed', 'twee-keer-fout', 'goed']).nieuwLevel, 2);
  assert.deepEqual(openLevels(spel), [1, 2]);
});

test('second tries and the herhaalstapel do not count towards unlocking', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  // Two woorden right on the second try are still two fouten.
  assert.equal(speelRonde(spel, 1, ['tweede-keer-goed', 'tweede-keer-goed', 'goed']).nieuwLevel, null);

  // One fout, then wrong again in the herhaalstapel: still only one fout, so it unlocks.
  spel.startRonde(1);
  speelWoord(spel, 'twee-keer-fout');
  speelWoord(spel, 'goed');
  speelWoord(spel, 'goed');
  speelWoord(spel, 'twee-keer-fout'); // the herhaalstapel
  assert.equal(spel.toestand().fase, 'klaar');
  assert.equal(spel.toestand().nieuwLevel, 2);
});

test('replaying an easier level never changes how far a speler has come', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  speelRonde(spel, 1);
  speelRonde(spel, 2);
  assert.deepEqual(openLevels(spel), [1, 2, 3]);

  assert.equal(speelRonde(spel, 1).nieuwLevel, null);
  assert.equal(speelRonde(spel, 1, ['twee-keer-fout', 'twee-keer-fout', 'goed']).nieuwLevel, null);
  assert.deepEqual(openLevels(spel), [1, 2, 3]);
});

test('the unlocked level is saved per speler and survives a reload', () => {
  const opslag = maakGeheugenOpslag();
  const spel = startSpel(opslag);
  const sam = kiesNieuweSpeler(spel, 'Sam');
  speelRonde(spel, 1);
  const daan = kiesNieuweSpeler(spel, 'Daan');

  const weerOpen = startSpel(opslag);
  weerOpen.kiesSpeler(sam);
  assert.deepEqual(openLevels(weerOpen), [1, 2]);
  weerOpen.kiesSpeler(daan);
  assert.deepEqual(openLevels(weerOpen), [1]);
});

test('a level without woorden yet is open but cannot be played', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  for (let n = 1; n < AANTAL_LEVELS; n++) speelRonde(spel, n);
  const laatste = spel.levels()[AANTAL_LEVELS - 1];
  assert.equal(laatste.open, true);
  assert.equal(laatste.speelbaar, false);
  assert.throws(() => spel.startRonde(AANTAL_LEVELS));
});

test('the end of a ronde stays put: an extra tap on "next" changes nothing', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  speelRonde(spel, 1);
  spel.volgendWoord();
  assert.equal(spel.toestand().fase, 'klaar');
  assert.equal(spel.toestand().nieuwLevel, 2);
});

test('unlocking a level without woorden yet does not offer to continue into it', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  for (let n = 1; n < AANTAL_LEVELS - 1; n++) speelRonde(spel, n);
  const einde = speelRonde(spel, AANTAL_LEVELS - 1);
  assert.equal(einde.nieuwLevel, AANTAL_LEVELS);
  assert.equal(einde.doorNaarNieuwLevel, false);
});
