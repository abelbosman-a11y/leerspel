const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakSpel } = require('../js/spel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { vasteRandom, testWoordenlijst } = require('./helpers.js');

// A fresh spel on the given opslag: like opening (or reopening) the page on the same device.
function open(opslag) {
  return maakSpel({ woordenlijst: testWoordenlijst, opslag, random: vasteRandom(1) });
}

function namen(spel) {
  return spel.spelers().map((s) => s.naam);
}

test('a new device has no spelers; added spelers are listed with their name and animal', () => {
  const spel = open(maakGeheugenOpslag());
  assert.deepEqual(spel.spelers(), []);

  spel.voegSpelerToe('Sam', 'uil');
  spel.voegSpelerToe('Daan', 'vos');

  assert.deepEqual(
    spel.spelers().map(({ naam, dier }) => ({ naam, dier })),
    [
      { naam: 'Sam', dier: 'uil' },
      { naam: 'Daan', dier: 'vos' },
    ],
  );
  const [sam, daan] = spel.spelers();
  assert.notEqual(sam.id, daan.id);
});

test('spelers are still there after closing and reopening the game', () => {
  const opslag = maakGeheugenOpslag();
  open(opslag).voegSpelerToe('Sam', 'uil');

  const weerOpen = open(opslag);
  assert.deepEqual(namen(weerOpen), ['Sam']);
  assert.equal(weerOpen.spelers()[0].dier, 'uil');
});

test('deleting a speler removes only that speler, also after reopening', () => {
  const opslag = maakGeheugenOpslag();
  const spel = open(opslag);
  spel.voegSpelerToe('Sam', 'uil');
  const daan = spel.voegSpelerToe('Daan', 'vos');

  spel.verwijderSpeler(daan);

  assert.deepEqual(namen(spel), ['Sam']);
  assert.deepEqual(namen(open(opslag)), ['Sam']);
});

test('a new speler starts at level 1', () => {
  const spel = open(maakGeheugenOpslag());
  spel.voegSpelerToe('Sam', 'uil');
  assert.equal(spel.spelers()[0].hoogsteLevel, 1);
});

test('a speler needs a name: spaces are trimmed and an empty name is refused', () => {
  const spel = open(maakGeheugenOpslag());
  assert.equal(spel.voegSpelerToe('   ', 'uil'), null);
  assert.deepEqual(spel.spelers(), []);

  spel.voegSpelerToe('  Sam ', 'uil');
  assert.deepEqual(namen(spel), ['Sam']);
});

test('a ronde is played by the chosen speler', () => {
  const spel = open(maakGeheugenOpslag());
  assert.throws(() => spel.startRonde(1));

  const sam = spel.voegSpelerToe('Sam', 'uil');
  spel.kiesSpeler(sam);
  spel.startRonde(1);
  assert.equal(spel.toestand().speler.naam, 'Sam');
});

test('a speler needs an animal picture too', () => {
  const spel = open(maakGeheugenOpslag());
  assert.equal(spel.voegSpelerToe('Sam', null), null);
  assert.deepEqual(spel.spelers(), []);
});

test('saved progress from an unknown version is refused, never overwritten', () => {
  const opslag = maakGeheugenOpslag();
  const toekomst = { versie: 99, spelers: [{ naam: 'Sam' }] };
  opslag.bewaar(toekomst);
  assert.throws(() => open(opslag));
  assert.deepEqual(opslag.laad(), toekomst);
});
