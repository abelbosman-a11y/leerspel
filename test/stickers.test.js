const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakSpel } = require('../js/spel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { vasteRandom, testWoordenlijst, kiesNieuweSpeler, speelWoord } = require('./helpers.js');

const STICKERS = ['eenhoorn', 'draak', 'dolfijn'];

function startSpel(opslag = maakGeheugenOpslag(), seed = 1) {
  return maakSpel({ woordenlijst: testWoordenlijst, stickers: STICKERS, opslag, random: vasteRandom(seed) });
}

const stickers = (spel) => spel.toestand().speler.stickers;

// Play a whole level-1 ronde: the first `fouten` woorden wrong once, then everything right.
function speelRonde(spel, fouten = 0) {
  spel.startRonde(1);
  for (let i = 0; spel.toestand().fase === 'woord'; i++) {
    speelWoord(spel, i < fouten ? 'tweede-keer-goed' : 'goed');
  }
  return spel.toestand();
}

test('a new speler has an empty stickerboek', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  assert.deepEqual(stickers(spel), []);
});

test('finishing a ronde earns exactly one sticker, shown at the end', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  const einde = speelRonde(spel);
  assert.ok(STICKERS.includes(einde.sticker));
  assert.deepEqual(stickers(spel), [einde.sticker]);
});

test('the sticker comes only after the herhaalstapel, and fouten do not cost it', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  spel.startRonde(1);
  for (let i = 0; i < 8; i++) speelWoord(spel, i < 3 ? 'twee-keer-fout' : 'goed');
  assert.equal(spel.toestand().inHerhaalstapel, true);
  assert.deepEqual(stickers(spel), []);

  while (spel.toestand().fase === 'woord') speelWoord(spel, 'twee-keer-fout');
  assert.equal(stickers(spel).length, 1);
});

test('new stickers come first, until the speler has them all', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  for (let i = 0; i < STICKERS.length; i++) speelRonde(spel);
  assert.deepEqual([...stickers(spel)].sort(), [...STICKERS].sort());

  speelRonde(spel); // all collected: any sticker again
  assert.equal(stickers(spel).length, STICKERS.length + 1);
});

test('stickers are saved per speler and survive a reload', () => {
  const opslag = maakGeheugenOpslag();
  const spel = startSpel(opslag);
  const sam = kiesNieuweSpeler(spel, 'Sam');
  speelRonde(spel);
  speelRonde(spel);
  const vanSam = stickers(spel);
  const daan = kiesNieuweSpeler(spel, 'Daan');
  speelRonde(spel);

  const weerOpen = startSpel(opslag, 9);
  weerOpen.kiesSpeler(sam);
  assert.deepEqual(stickers(weerOpen), vanSam);
  weerOpen.kiesSpeler(daan);
  assert.equal(stickers(weerOpen).length, 1);
});

test('the stickerboek lists every sticker with how often the speler has it', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  for (let i = 0; i < STICKERS.length + 1; i++) speelRonde(spel);
  const boek = spel.stickerboek();
  assert.deepEqual(boek.map((v) => v.sticker), STICKERS);
  assert.equal(boek.reduce((som, v) => som + v.aantal, 0), STICKERS.length + 1);
  assert.ok(boek.every((v) => v.aantal >= 1));
});

test('a new speler sees every sticker in the stickerboek still to collect', () => {
  const spel = startSpel();
  kiesNieuweSpeler(spel);
  assert.deepEqual(spel.stickerboek(), STICKERS.map((sticker) => ({ sticker, aantal: 0, gouden: false })));
});
