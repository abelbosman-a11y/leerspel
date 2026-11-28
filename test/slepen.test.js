const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakSpel } = require('../js/spel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { vasteRandom, kiesNieuweSpeler } = require('./helpers.js');

// A ronde with the single woord "kat".
function spelMetKat() {
  const lijst = { levels: [{ level: 1, afleiders: 0, woorden: [{ woord: 'kat', klanken: ['k', 'a', 't'], plaatje: 'x.png' }] }] };
  const spel = maakSpel({ woordenlijst: lijst, opslag: maakGeheugenOpslag(), random: vasteRandom(1) });
  kiesNieuweSpeler(spel);
  spel.startRonde(1);
  return spel;
}

const tegel = (spel, klank) => spel.toestand().tegels.find((t) => t.klank === klank).id;
const vakjes = (spel) => spel.toestand().vakjes.map((v) => (v ? v.klank : null));
const vrij = (spel) => spel.toestand().tegels.filter((t) => !t.geplaatst).map((t) => t.klank).sort();

test('a tegel can be dragged into a chosen empty vakje', () => {
  const spel = spelMetKat();
  spel.plaatsTegelIn(tegel(spel, 't'), 2);
  assert.deepEqual(vakjes(spel), [null, null, 't']);
  spel.plaatsTegelIn(tegel(spel, 'k'), 0);
  spel.plaatsTegel(tegel(spel, 'a')); // tapping still fills the first empty vakje
  assert.deepEqual(vakjes(spel), ['k', 'a', 't']);
  assert.equal(spel.drukOk().uitkomst, 'goed');
});

test('dropping onto a filled vakje sends the tegel that was there back', () => {
  const spel = spelMetKat();
  spel.plaatsTegelIn(tegel(spel, 'a'), 0);
  spel.plaatsTegelIn(tegel(spel, 'k'), 0);
  assert.deepEqual(vakjes(spel), ['k', null, null]);
  assert.deepEqual(vrij(spel), ['a', 't']);
});

test('dragging a tegel from one vakje to another swaps them', () => {
  const spel = spelMetKat();
  spel.plaatsTegelIn(tegel(spel, 't'), 0);
  spel.plaatsTegelIn(tegel(spel, 'k'), 2);
  spel.plaatsTegelIn(tegel(spel, 't'), 2); // t moves to vakje 2, k goes to where t was
  assert.deepEqual(vakjes(spel), ['k', null, 't']);

  spel.plaatsTegelIn(tegel(spel, 'k'), 1); // to an empty vakje: just moves
  assert.deepEqual(vakjes(spel), [null, 'k', 't']);
});

test('dragging is ignored once the woord is done, or for a vakje that does not exist', () => {
  const spel = spelMetKat();
  spel.plaatsTegelIn(tegel(spel, 'k'), 5);
  assert.deepEqual(vakjes(spel), [null, null, null]);

  for (const [klank, i] of [['k', 0], ['a', 1], ['t', 2]]) spel.plaatsTegelIn(tegel(spel, klank), i);
  spel.drukOk();
  spel.plaatsTegelIn(tegel(spel, 'k'), 2);
  assert.deepEqual(vakjes(spel), ['k', 'a', 't']);
});
