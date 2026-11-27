const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakSpel } = require('../js/spel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { vasteRandom, testWoordenlijst } = require('./helpers.js');

function nieuwSpel(seed = 1) {
  return maakSpel({
    woordenlijst: testWoordenlijst,
    opslag: maakGeheugenOpslag(),
    random: vasteRandom(seed),
  });
}

// Spell the current woord correctly: tap, for each klank in order, a free tegel showing it.
function spelGoed(spel) {
  for (const klank of spel.toestand().woord.klanken) {
    const tegel = spel.toestand().tegels.find((t) => t.klank === klank && !t.geplaatst);
    spel.plaatsTegel(tegel.id);
  }
}

test('a ronde has 8 different woorden from the chosen level', () => {
  const spel = nieuwSpel();
  spel.startRonde(1);
  const level1 = testWoordenlijst.levels[0].woorden.map((x) => x.woord);
  const gezien = [];
  while (spel.toestand().fase === 'woord') {
    gezien.push(spel.toestand().woord.tekst);
    spelGoed(spel);
    assert.equal(spel.drukOk().uitkomst, 'goed');
    spel.volgendWoord();
  }
  assert.equal(gezien.length, 8);
  assert.equal(new Set(gezien).size, 8);
  for (const woord of gezien) assert.ok(level1.includes(woord), woord + ' is not a level-1 woord');
  assert.equal(spel.toestand().fase, 'klaar');
});

test('tapping tegels fills the first empty vakje, and tapping a placed tegel sends it back', () => {
  const spel = nieuwSpel();
  spel.startRonde(1);
  const [a, b, c] = spel.toestand().tegels;

  spel.plaatsTegel(a.id);
  spel.plaatsTegel(b.id);
  assert.deepEqual(spel.toestand().vakjes.map((v) => v && v.tegelId), [a.id, b.id, null]);

  spel.haalTegelTerug(a.id);
  assert.deepEqual(spel.toestand().vakjes.map((v) => v && v.tegelId), [null, b.id, null]);
  assert.equal(spel.toestand().tegels.find((t) => t.id === a.id).geplaatst, false);

  spel.plaatsTegel(c.id);
  assert.deepEqual(spel.toestand().vakjes.map((v) => v && v.tegelId), [c.id, b.id, null]);
});

test('✓ is refused while any vakje is empty', () => {
  const spel = nieuwSpel();
  spel.startRonde(1);
  const woordVoor = spel.toestand().woord.tekst;
  assert.equal(spel.toestand().okMogelijk, false);
  assert.equal(spel.drukOk().uitkomst, 'niet-vol');

  const [a, b] = spel.toestand().tegels;
  spel.plaatsTegel(a.id);
  spel.plaatsTegel(b.id);
  assert.equal(spel.toestand().okMogelijk, false);
  assert.equal(spel.drukOk().uitkomst, 'niet-vol');
  assert.equal(spel.toestand().woord.tekst, woordVoor);
  assert.equal(spel.toestand().vakjes.filter(Boolean).length, 2);
});

test('a correct woord is accepted and only then can the ronde move on', () => {
  const spel = nieuwSpel();
  spel.startRonde(1);
  const eerste = spel.toestand().woord.tekst;
  spel.volgendWoord(); // not answered yet: ignored
  assert.equal(spel.toestand().woord.tekst, eerste);
  assert.equal(spel.toestand().positie, 1);
  assert.equal(spel.toestand().aantalWoorden, 8);

  spelGoed(spel);
  assert.equal(spel.toestand().okMogelijk, true);
  assert.equal(spel.drukOk().uitkomst, 'goed');
  assert.equal(spel.toestand().woordGoed, true);
  spel.volgendWoord();
  assert.notEqual(spel.toestand().woord.tekst, eerste);
  assert.equal(spel.toestand().positie, 2);
});

test('tegels show the woord\'s klanken, shuffled so they never start in the right order', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const spel = nieuwSpel(seed);
    spel.startRonde(1);
    while (spel.toestand().fase === 'woord') {
      const { woord, tegels, vakjes } = spel.toestand();
      const getoond = tegels.map((t) => t.klank);
      assert.deepEqual([...getoond].sort(), [...woord.klanken].sort());
      assert.notDeepEqual(getoond, woord.klanken, `seed ${seed}: ${woord.tekst} tegels in solved order`);
      assert.equal(vakjes.length, woord.klanken.length);
      spelGoed(spel);
      spel.drukOk();
      spel.volgendWoord();
    }
  }
});
