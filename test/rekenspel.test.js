const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakRekenspel, SOMMEN_PER_RONDE } = require('../js/rekenspel.js');
const { vasteRandom, tweeGetallen } = require('./helpers.js');

// Every level of spoor 1 is open, so these tests can play any of them.
const VOORTGANG = { lees: () => ({ hoogsteLevel: { 1: 4 } }), bewaar() {} };

const SPOREN = {
  tijden: [
    { drieSterren: 15, tweeSterren: 30 },
    { drieSterren: 10, tweeSterren: 20 },
  ],
  sporen: [{ spoor: 1, soort: 'plus', tot: 10 }],
};

// A clock the test moves by hand, in seconds.
function maakKlok() {
  let nu = 0;
  const klok = () => nu * 1000;
  klok.wacht = (seconden) => (nu += seconden);
  return klok;
}

function start(seed = 1) {
  const klok = maakKlok();
  const reken = maakRekenspel({ sporen: SPOREN, random: vasteRandom(seed), klok, voortgang: VOORTGANG });
  reken.startRonde(1, 1);
  return { reken, klok };
}

function typ(reken, getal) {
  for (const cijfer of String(getal)) reken.typCijfer(Number(cijfer));
}

function juist(reken) {
  return reken.toestand().som.antwoord;
}

// Answer the current som right (after `seconden`) or wrong, and go on.
function beantwoord(reken, klok, manier, seconden = 1) {
  klok.wacht(seconden);
  typ(reken, manier === 'goed' ? juist(reken) : juist(reken) + 1);
  const uitkomst = reken.drukOk();
  reken.volgendeSom();
  return uitkomst;
}

test('a ronde has 8 different sommen adding up to at most 10', () => {
  const { reken, klok } = start();
  const gezien = new Set();
  for (let i = 1; i <= SOMMEN_PER_RONDE; i++) {
    const t = reken.toestand();
    assert.equal(t.fase, 'som');
    assert.equal(t.positie, i);
    assert.equal(t.aantal, 8);
    const { a, teken, b, antwoord } = tweeGetallen(t.som);
    assert.equal(teken, '+');
    assert.equal(a + b, antwoord);
    assert.ok(a >= 1 && b >= 1 && antwoord <= 10);
    gezien.add(`${a}+${b}`);
    beantwoord(reken, klok, 'goed');
  }
  assert.equal(gezien.size, 8);
  assert.equal(reken.toestand().fase, 'klaar');
});

test('a right answer earns stars by how fast it came', () => {
  const { reken, klok } = start();
  assert.deepEqual(beantwoord(reken, klok, 'goed', 4), { uitkomst: 'goed', sterren: 3 });
  assert.deepEqual(beantwoord(reken, klok, 'goed', 15), { uitkomst: 'goed', sterren: 3 });
  assert.deepEqual(beantwoord(reken, klok, 'goed', 16), { uitkomst: 'goed', sterren: 2 });
  assert.deepEqual(beantwoord(reken, klok, 'goed', 30), { uitkomst: 'goed', sterren: 2 });
  assert.deepEqual(beantwoord(reken, klok, 'goed', 31), { uitkomst: 'goed', sterren: 1 });
  assert.deepEqual(beantwoord(reken, klok, 'goed', 600), { uitkomst: 'goed', sterren: 1 });
});

test('higher levels ask for faster answers', () => {
  const klok = maakKlok();
  const reken = maakRekenspel({ sporen: SPOREN, random: vasteRandom(1), klok, voortgang: VOORTGANG });
  reken.startRonde(1, 2);
  assert.equal(beantwoord(reken, klok, 'goed', 12).sterren, 2);
});

test('time runs from showing the som, not from the start of the ronde', () => {
  const { reken, klok } = start();
  beantwoord(reken, klok, 'goed', 25);
  assert.equal(beantwoord(reken, klok, 'goed', 5).sterren, 3);
});

test('a wrong answer gets no stars and shows the right answer', () => {
  const { reken, klok } = start();
  const antwoord = juist(reken);
  klok.wacht(1);
  typ(reken, antwoord + 1);
  assert.deepEqual(reken.drukOk(), { uitkomst: 'fout', antwoord });
  assert.deepEqual(reken.toestand().beantwoord, { goed: false, sterren: 0, antwoord });
  assert.deepEqual(reken.drukOk(), { uitkomst: 'fout', antwoord }, 'pressing ✓ again changes nothing');
});

test('typing: at most 3 digits, ← removes the last, ✓ needs a digit', () => {
  const { reken } = start();
  assert.deepEqual(reken.drukOk(), { uitkomst: 'leeg' });
  typ(reken, 1234);
  assert.equal(reken.toestand().invoer, '123');
  reken.wisCijfer();
  assert.equal(reken.toestand().invoer, '12');
  reken.wisCijfer();
  reken.wisCijfer();
  reken.wisCijfer();
  assert.equal(reken.toestand().invoer, '');
  reken.typCijfer(0);
  reken.typCijfer(7);
  assert.equal(reken.toestand().invoer, '7', 'no leading zero');
});

test('after ✓ the answer cannot be changed, and the next som waits for it', () => {
  const { reken } = start();
  const eerste = reken.toestand().som;
  reken.volgendeSom();
  assert.deepEqual(reken.toestand().som, eerste, 'no skipping an unanswered som');
  typ(reken, juist(reken));
  reken.drukOk();
  reken.typCijfer(5);
  reken.wisCijfer();
  assert.equal(reken.toestand().invoer, String(eerste.antwoord));
});

test('sommen answered wrong come back once after the 8, without stars', () => {
  const { reken, klok } = start();
  const fout = [];
  for (let i = 0; i < 8; i++) {
    if (i === 2 || i === 5) fout.push(reken.toestand().som);
    beantwoord(reken, klok, i === 2 || i === 5 ? 'fout' : 'goed');
  }
  let t = reken.toestand();
  assert.equal(t.inHerhaalstapel, true);
  assert.equal(t.aantal, 2);
  assert.deepEqual(t.som, fout[0]);
  assert.deepEqual(beantwoord(reken, klok, 'goed', 1), { uitkomst: 'goed', sterren: 0 });
  assert.deepEqual(reken.toestand().som, fout[1]);
  beantwoord(reken, klok, 'fout'); // wrong again: played once only
  t = reken.toestand();
  assert.equal(t.fase, 'klaar');
  assert.equal(t.sterren, 6 * 3);
  assert.equal(t.maxSterren, 24);
});

test('a ronde can be stopped halfway', () => {
  const { reken, klok } = start();
  beantwoord(reken, klok, 'goed');
  reken.stopRonde();
  assert.equal(reken.toestand().fase, 'geen-ronde');
  assert.deepEqual(reken.drukOk(), { uitkomst: 'geen-ronde' });
});

test('a spoor or level that does not exist cannot be started', () => {
  const reken = maakRekenspel({ sporen: SPOREN, random: vasteRandom(1), klok: maakKlok(), voortgang: VOORTGANG });
  assert.throws(() => reken.startRonde(9, 1));
  assert.throws(() => reken.startRonde(1, 3));
  assert.throws(() => reken.startRonde(1, 0));
});

test('the state says when typing and ✓ are possible', () => {
  const { reken } = start();
  assert.equal(reken.toestand().kanTypen, true);
  assert.equal(reken.toestand().okMogelijk, false);
  typ(reken, juist(reken));
  assert.equal(reken.toestand().okMogelijk, true);
  reken.drukOk();
  assert.equal(reken.toestand().kanTypen, false);
  assert.equal(reken.toestand().okMogelijk, false);
});
