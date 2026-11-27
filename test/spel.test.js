const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakSpel } = require('../js/spel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { vasteRandom, testWoordenlijst } = require('./helpers.js');

// A spel with one speler, Sam, already chosen.
function metSpeler(spel) {
  spel.kiesSpeler(spel.voegSpelerToe('Sam', 'uil'));
  return spel;
}

function nieuwSpel(seed = 1) {
  return metSpeler(
    maakSpel({
      woordenlijst: testWoordenlijst,
      opslag: maakGeheugenOpslag(),
      random: vasteRandom(seed),
    }),
  );
}

// A spel whose only level holds exactly these woorden, e.g. spelMet('kat') or spelMet(['p','o','p']).
function spelMet(...woorden) {
  const lijst = {
    levels: [
      {
        level: 1,
        afleiders: 0,
        woorden: woorden.map((klanken) => {
          klanken = Array.isArray(klanken) ? klanken : klanken.split('');
          return { woord: klanken.join(''), klanken, plaatje: 'x.png' };
        }),
      },
    ],
  };
  const spel = metSpeler(maakSpel({ woordenlijst: lijst, opslag: maakGeheugenOpslag(), random: vasteRandom(1) }));
  spel.startRonde(1);
  return spel;
}

// Tap free tegels showing these klanken, in this order.
function tik(spel, ...klanken) {
  for (const klank of klanken) {
    const tegel = spel.toestand().tegels.find((t) => t.klank === klank && !t.geplaatst);
    spel.plaatsTegel(tegel.id);
  }
}

function vakjesKlanken(spel) {
  return spel.toestand().vakjes.map((v) => (v ? v.klank : null));
}

// Spell the current woord correctly: tap, for each klank in order, a free tegel showing it.
function spelGoed(spel) {
  tik(spel, ...spel.toestand().woord.klanken);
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

test('a wrong first ✓ marks the wrong vakjes, sends those tegels back and keeps the right ones', () => {
  const spel = spelMet('kat');
  tik(spel, 't', 'a', 'k');

  const antwoord = spel.drukOk();

  assert.equal(antwoord.uitkomst, 'opnieuw');
  assert.deepEqual(antwoord.verkeerdeVakjes, [0, 2]);
  assert.deepEqual(vakjesKlanken(spel), [null, 'a', null]);
  const vrij = spel.toestand().tegels.filter((t) => !t.geplaatst).map((t) => t.klank).sort();
  assert.deepEqual(vrij, ['k', 't']);

  tik(spel, 'k', 't');
  assert.equal(spel.drukOk().uitkomst, 'goed');
});

test('a second wrong ✓ shows the correct woord, and then the game moves on', () => {
  const spel = spelMet('kat', 'vis');
  const eerste = spel.toestand().woord.tekst;
  const fout = eerste === 'kat' ? ['t', 'a', 'k'] : ['s', 'i', 'v'];
  tik(spel, ...fout);
  spel.drukOk();
  tik(spel, fout[0], fout[2]); // same mistake again

  assert.equal(spel.drukOk().uitkomst, 'voorgedaan');
  assert.deepEqual(vakjesKlanken(spel), spel.toestand().woord.klanken);
  assert.equal(spel.toestand().voorgedaan, true);
  assert.equal(spel.toestand().okMogelijk, false);

  spel.volgendWoord();
  assert.notEqual(spel.toestand().woord.tekst, eerste);
});

test('a woord is a fout when its first ✓ was wrong, even if the second try is right', () => {
  const spel = spelMet('kat', 'vis', 'bal');
  const fouten = [];
  for (const manier of ['goed', 'tweede-keer-goed', 'twee-keer-fout']) {
    if (manier !== 'goed') fouten.push(spel.toestand().woord.tekst);
    speelWoord(spel, manier);
  }
  while (spel.toestand().fase === 'woord') speelWoord(spel, 'goed'); // the herhaalstapel
  assert.deepEqual(spel.toestand().fouten, fouten);
});

test('identical klanken are interchangeable: either p tegel fits either p vakje', () => {
  for (const volgorde of [[0, 1], [1, 0]]) {
    const spel = spelMet('pop');
    const pTegels = spel.toestand().tegels.filter((t) => t.klank === 'p');
    const o = spel.toestand().tegels.find((t) => t.klank === 'o');
    spel.plaatsTegel(pTegels[volgorde[0]].id);
    spel.plaatsTegel(o.id);
    spel.plaatsTegel(pTegels[volgorde[1]].id);
    assert.equal(spel.drukOk().uitkomst, 'goed');
  }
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

test("after the woorden, the herhaalstapel replays exactly this ronde's fouten", () => {
  const spel = spelMet('kat', 'vis', 'bal', 'pen');
  const fouten = [];
  for (const manier of ['tweede-keer-goed', 'goed', 'twee-keer-fout', 'goed']) {
    if (manier !== 'goed') fouten.push(spel.toestand().woord.tekst);
    speelWoord(spel, manier);
  }

  const herhaald = [];
  while (spel.toestand().fase === 'woord') {
    assert.equal(spel.toestand().inHerhaalstapel, true);
    herhaald.push(spel.toestand().woord.tekst);
    speelWoord(spel, 'goed');
  }
  assert.deepEqual(herhaald, fouten);
  assert.equal(spel.toestand().fase, 'klaar');
});

test('the herhaalstapel is played once, even when its woorden go wrong again', () => {
  const spel = spelMet('kat', 'vis');
  const eerste = spel.toestand().woord.tekst;
  speelWoord(spel, 'twee-keer-fout');
  speelWoord(spel, 'goed');

  assert.equal(spel.toestand().inHerhaalstapel, true);
  assert.equal(spel.toestand().woord.tekst, eerste);
  // The second-try rule also applies here: marked and sent back, then shown.
  const omgekeerd = [...spel.toestand().woord.klanken].reverse();
  tik(spel, ...omgekeerd);
  assert.deepEqual(spel.drukOk().verkeerdeVakjes, [0, 2]);
  assert.deepEqual(vakjesKlanken(spel), [null, omgekeerd[1], null]);
  tik(spel, omgekeerd[0], omgekeerd[2]);
  assert.equal(spel.drukOk().uitkomst, 'voorgedaan');
  spel.volgendWoord();

  assert.equal(spel.toestand().fase, 'klaar');
  assert.deepEqual(spel.toestand().fouten, [eerste]);
});

test('a ronde without fouten ends right after its woorden, with no herhaalstapel', () => {
  const spel = spelMet('kat', 'vis', 'bal');
  assert.equal(spel.toestand().inHerhaalstapel, false);
  for (let i = 0; i < 3; i++) speelWoord(spel, 'goed');
  assert.equal(spel.toestand().fase, 'klaar');
  assert.deepEqual(spel.toestand().fouten, []);
});
