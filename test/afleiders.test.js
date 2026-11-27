const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakSpel } = require('../js/spel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { vasteRandom, kiesNieuweSpeler, tik, speelWoord } = require('./helpers.js');

function w(...klanken) {
  return { woord: klanken.join(''), klanken, plaatje: 'x.png' };
}

// Level 1 has no afleiders, level 2 has 2. Level 2's klanken: k a t v i s b l m aa n o p.
const lijst = {
  levels: [
    { level: 1, afleiders: 0, woorden: [w('k', 'a', 't'), w('v', 'i', 's'), w('b', 'a', 'l')] },
    { level: 2, afleiders: 2, woorden: [w('k', 'a', 't'), w('v', 'i', 's'), w('b', 'a', 'l'), w('m', 'aa', 'n'), w('p', 'o', 'p')] },
  ],
};
const LEVEL2_KLANKEN = ['k', 'a', 't', 'v', 'i', 's', 'b', 'l', 'm', 'aa', 'n', 'o', 'p'];

// A speler who may play level 2: Sam played level 1, with the first `fouten` woorden wrong once.
function spelOpLevel2(seed = 1, fouten = 0) {
  const spel = maakSpel({ woordenlijst: lijst, opslag: maakGeheugenOpslag(), random: vasteRandom(seed) });
  kiesNieuweSpeler(spel);
  spel.startRonde(1);
  for (let i = 0; spel.toestand().fase === 'woord'; i++) speelWoord(spel, i < fouten ? 'tweede-keer-goed' : 'goed');
  return spel;
}

// The klanken of the tegels that are not needed for the woord.
function afleiders(toestand) {
  const over = toestand.tegels.map((t) => t.klank);
  for (const klank of toestand.woord.klanken) over.splice(over.indexOf(klank), 1);
  return over;
}

test('levels without afleiders show exactly the woord\'s klanken', () => {
  const spel = maakSpel({ woordenlijst: lijst, opslag: maakGeheugenOpslag(), random: vasteRandom(1) });
  kiesNieuweSpeler(spel);
  spel.startRonde(1);
  assert.deepEqual(afleiders(spel.toestand()), []);
});

test('a level with 2 afleiders adds 2 klanken from that level that are not in the woord', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const spel = spelOpLevel2(seed);
    spel.startRonde(2);
    const t = spel.toestand();
    const extra = afleiders(t);
    assert.equal(extra.length, 2, `seed ${seed}`);
    assert.equal(new Set(extra).size, 2, `seed ${seed}: the afleiders differ`);
    for (const klank of extra) {
      assert.ok(!t.woord.klanken.includes(klank), `seed ${seed}: ${klank} is in ${t.woord.tekst}`);
      assert.ok(LEVEL2_KLANKEN.includes(klank), `seed ${seed}: ${klank} is not a level-2 klank`);
    }
  }
});

test('afleiders are shuffled in: they are not always at the end', () => {
  const posities = new Set();
  for (let seed = 1; seed <= 20; seed++) {
    const spel = spelOpLevel2(seed);
    spel.startRonde(2);
    const t = spel.toestand();
    const extra = afleiders(t);
    t.tegels.forEach((tegel, i) => extra.includes(tegel.klank) && posities.add(i));
  }
  assert.ok([...posities].some((i) => i < 3), 'an afleider sometimes comes before the woord\'s own tegels');
});

test('✓ only needs the vakjes filled: leftover afleiders do not block it', () => {
  const spel = spelOpLevel2();
  spel.startRonde(2);
  tik(spel, ...spel.toestand().woord.klanken);
  assert.equal(spel.toestand().okMogelijk, true);
  assert.equal(spel.drukOk().uitkomst, 'goed');
});

test('an afleider in a vakje is wrong for that vakje and goes back', () => {
  const spel = spelOpLevel2();
  spel.startRonde(2);
  const t = spel.toestand();
  const [afleider] = afleiders(t);
  tik(spel, afleider, ...t.woord.klanken.slice(1));
  const antwoord = spel.drukOk();
  assert.equal(antwoord.uitkomst, 'opnieuw');
  assert.deepEqual(antwoord.verkeerdeVakjes, [0]);
  assert.ok(!spel.toestand().vakjes[0]);
});

test('an oefenwoord from level 1 gets the afleiders of the level-2 ronde it is played in', () => {
  const spel = spelOpLevel2(1, 1); // one fout in level 1: it becomes an oefenwoord, level 2 still opens
  const [oefenwoord] = spel.toestand().speler.oefenwoorden;
  spel.startRonde(2);
  const t = spel.toestand();
  assert.equal(t.woord.tekst, oefenwoord);
  const extra = afleiders(t);
  assert.equal(extra.length, 2);
  for (const klank of extra) assert.ok(LEVEL2_KLANKEN.includes(klank) && !t.woord.klanken.includes(klank));
});
