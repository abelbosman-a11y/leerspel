const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakSpel } = require('../js/spel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { vasteRandom, testWoordenlijst, kiesNieuweSpeler, speelWoord } = require('./helpers.js');

function startSpel(opslag = maakGeheugenOpslag()) {
  return maakSpel({ woordenlijst: testWoordenlijst, stickers: ['eenhoorn', 'draak'], opslag, random: vasteRandom(1) });
}

const speler = (spel) => spel.toestand().speler;
const openLevels = (spel) => spel.levels().filter((l) => l.open).map((l) => l.nummer);

test('a ronde can be stopped halfway, and the speler is back home', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  spel.startRonde(1);
  speelWoord(spel, 'goed');
  spel.stopRonde();
  assert.equal(spel.toestand().fase, 'geen-ronde');
});

test('a stopped ronde earns no sticker and unlocks nothing', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  spel.startRonde(1);
  for (let i = 0; i < 7; i++) speelWoord(spel, 'goed'); // all right, one woord to go
  spel.stopRonde();
  assert.deepEqual(speler(spel).stickers, []);
  assert.deepEqual(openLevels(spel), [1]);
});

test('fouten made before stopping still become oefenwoorden, also after a reload', () => {
  const opslag = maakGeheugenOpslag();
  const spel = startSpel(opslag);
  const sam = kiesNieuweSpeler(spel);
  spel.startRonde(1);
  const fout = spel.toestand().woord.tekst;
  speelWoord(spel, 'tweede-keer-goed');
  speelWoord(spel, 'goed');
  spel.stopRonde();
  assert.deepEqual(speler(spel).oefenwoorden, [fout]);

  const weerOpen = startSpel(opslag);
  weerOpen.kiesSpeler(sam);
  assert.deepEqual(speler(weerOpen).oefenwoorden, [fout]);
});

test('stopping during the herhaalstapel also earns no sticker', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  spel.startRonde(1);
  for (let i = 0; i < 8; i++) speelWoord(spel, i === 0 ? 'twee-keer-fout' : 'goed');
  assert.equal(spel.toestand().inHerhaalstapel, true);
  spel.stopRonde();
  assert.deepEqual(speler(spel).stickers, []);
});

test('after stopping, actions on the old ronde do nothing', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  spel.startRonde(1);
  spel.stopRonde();
  spel.volgendWoord();
  spel.plaatsTegel(0);
  spel.haalTegelTerug(0);
  assert.equal(spel.drukOk().uitkomst, 'geen-ronde');
  assert.equal(spel.toestand().fase, 'geen-ronde');
});
