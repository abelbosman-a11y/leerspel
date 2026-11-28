const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakSpel } = require('../js/spel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { vasteRandom, kiesNieuweSpeler, speelWoord } = require('./helpers.js');

function w(woord, klanken) {
  return { woord, klanken, plaatje: woord + '.png' };
}

// Four small levels and one uitdaging after level 3 with the b/d/p klanken.
function lijstMet(uitdaging) {
  return {
    levels: [
      { level: 1, afleiders: 0, woorden: [w('kat', ['k', 'a', 't'])] },
      { level: 2, afleiders: 0, woorden: [w('maan', ['m', 'aa', 'n'])] },
      { level: 3, afleiders: 0, woorden: [w('muis', ['m', 'ui', 's'])] },
      { level: 4, afleiders: 1, woorden: [w('vis', ['v', 'i', 's']), w('zon', ['z', 'o', 'n'])] },
    ],
    uitdagingen: [
      Object.assign({
        uitdaging: 1,
        naLevel: 3,
        paren: [['b', 'd', 'p']],
        afleiders: 2,
        sticker: 'trofee',
        woorden: [w('bal', ['b', 'a', 'l']), w('bed', ['b', 'e', 'd']), w('bus', ['b', 'u', 's'])],
      }, uitdaging),
    ],
  };
}

function maak(uitdaging = {}, opslag = maakGeheugenOpslag()) {
  const spel = maakSpel({ woordenlijst: lijstMet(uitdaging), stickers: ['vlinder', 'zebra'], opslag, random: vasteRandom(3) });
  kiesNieuweSpeler(spel);
  return spel;
}

// Play every woord of the current ronde in the given way until the ronde is klaar.
function speelRondeUit(spel, manieren = []) {
  let i = 0;
  while (spel.toestand().fase === 'woord') {
    const t = spel.toestand();
    speelWoord(spel, t.inHerhaalstapel ? 'goed' : manieren[i++] || 'goed');
  }
  return spel.toestand();
}

function haalLevels(spel, tot) {
  for (let nummer = 1; nummer <= tot; nummer++) {
    spel.startRonde(nummer);
    speelRondeUit(spel);
  }
}

// Play the uitdaging until the woord with this spelling is up, and return its tegel klanken.
function tegelsVoor(spel, spelling) {
  spel.startUitdaging(1);
  while (spel.toestand().woord.tekst !== spelling) speelWoord(spel, 'goed');
  return spel.toestand().tegels.map((t) => t.klank).sort();
}

test('an uitdaging is closed until the level before it is passed', () => {
  const spel = maak();
  assert.deepEqual(spel.uitdagingen().map((u) => [u.nummer, u.naLevel, u.open]), [[1, 3, false]]);
  assert.throws(() => spel.startUitdaging(1));

  haalLevels(spel, 2);
  assert.equal(spel.uitdagingen()[0].open, false);
  haalLevels(spel, 3);
  assert.equal(spel.uitdagingen()[0].open, true);
});

test('skipping the uitdaging never blocks the next level', () => {
  const spel = maak();
  haalLevels(spel, 3);
  assert.equal(spel.levels()[3].open, true);
  spel.startRonde(4);
  assert.equal(spel.toestand().fase, 'woord');
});

test('the afleiders are the confusable partners of the woord’s klanken', () => {
  const spel = maak();
  haalLevels(spel, 3);
  assert.deepEqual(tegelsVoor(spel, 'bal'), ['a', 'b', 'd', 'l', 'p']);
  // bed already has b and d: only p is left as a partner.
  assert.deepEqual(tegelsVoor(spel, 'bed'), ['b', 'd', 'e', 'p']);
});

test('too few partners are topped up with other klanken from the pairs', () => {
  const spel = maak({ paren: [['b', 'd'], ['s', 'z']] });
  haalLevels(spel, 3);
  const tegels = tegelsVoor(spel, 'bal');
  assert.equal(tegels.length, 5);
  assert.ok(tegels.includes('d'), 'the partner of b comes first');
  assert.equal(tegels.filter((k) => k === 's' || k === 'z').length, 1);
});

test('an uitdaging with at most 1 fout earns its gouden sticker', () => {
  const spel = maak();
  haalLevels(spel, 3);
  spel.startUitdaging(1);
  assert.equal(spel.toestand().uitdaging, 1);
  const klaar = speelRondeUit(spel, ['tweede-keer-goed']);
  assert.equal(klaar.fase, 'klaar');
  assert.equal(klaar.uitdaging, 1);
  assert.equal(klaar.sticker, 'trofee');
  assert.equal(klaar.gouden, true);
  assert.equal(klaar.nieuwLevel, null);
  assert.equal(klaar.doorNaarNieuwLevel, false);
  assert.equal(spel.uitdagingen()[0].gehaald, true);
  assert.deepEqual(spel.stickerboek().filter((s) => s.gouden), [{ sticker: 'trofee', aantal: 1, gouden: true }]);

  // Earning it again adds to its count.
  spel.startUitdaging(1);
  speelRondeUit(spel);
  assert.deepEqual(spel.stickerboek().filter((s) => s.gouden), [{ sticker: 'trofee', aantal: 2, gouden: true }]);
});

test('an uitdaging with 2 fouten earns a normal sticker and can be tried again', () => {
  const spel = maak();
  haalLevels(spel, 3);
  const stickersVoor = spel.toestand().speler.stickers.length;
  spel.startUitdaging(1);
  const klaar = speelRondeUit(spel, ['twee-keer-fout', 'tweede-keer-goed']);
  assert.equal(klaar.gouden, false);
  assert.ok(['vlinder', 'zebra'].includes(klaar.sticker));
  assert.equal(spel.toestand().speler.stickers.length, stickersVoor + 1);
  assert.equal(spel.uitdagingen()[0].gehaald, false);
  assert.deepEqual(spel.stickerboek().filter((s) => s.gouden), [{ sticker: 'trofee', aantal: 0, gouden: true }]);
});

test('fouten in an uitdaging go on the herhaalstapel and become oefenwoorden', () => {
  const spel = maak();
  haalLevels(spel, 3);
  spel.startUitdaging(1);
  const eerste = spel.toestand().woord.tekst;
  speelWoord(spel, 'tweede-keer-goed');
  while (!spel.toestand().inHerhaalstapel) speelWoord(spel, 'goed');
  assert.equal(spel.toestand().woord.tekst, eerste);
  speelRondeUit(spel);
  assert.deepEqual(spel.toestand().speler.oefenwoorden, [eerste]);

  // The oefenwoord opens the next ronde, also in a normal level.
  spel.startRonde(4);
  assert.equal(spel.toestand().woord.tekst, eerste);
});

test('an uitdaging only brings back oefenwoorden with a klank from its pairs', () => {
  const spel = maak();
  haalLevels(spel, 3);
  spel.startRonde(1);
  speelRondeUit(spel, ['tweede-keer-goed']); // kat becomes an oefenwoord
  assert.deepEqual(spel.toestand().speler.oefenwoorden, ['kat']);

  spel.startUitdaging(1);
  const gespeeld = [];
  while (spel.toestand().fase === 'woord') {
    gespeeld.push(spel.toestand().woord.tekst);
    speelWoord(spel, 'goed');
  }
  assert.ok(!gespeeld.includes('kat'), 'kat has no b, d or p');
  assert.deepEqual(spel.toestand().speler.oefenwoorden, ['kat'], 'it stays an oefenwoord for later');
});

test('playing an uitdaging never changes how far the speler has come', () => {
  const spel = maak();
  haalLevels(spel, 3);
  spel.startUitdaging(1);
  speelRondeUit(spel);
  assert.equal(spel.toestand().speler.hoogsteLevel, 4);
});

// Twelve small levels and an uitdaging after the last one, which has no next level to open.
function lijstMetLaatsteUitdaging() {
  const letters = ['k', 'm', 'v', 'r', 'l', 'n', 's', 'h', 'j', 'w', 'z', 'd'];
  const levels = letters.map((l, i) => ({
    level: i + 1,
    afleiders: 0,
    woorden: [w(l + 'ap', [l, 'a', 'p']), w(l + 'ot', [l, 'o', 't'])],
  }));
  const uitdagingen = [{
    uitdaging: 4, naLevel: 12, paren: [['ei', 'ij']], afleiders: 1, sticker: 'kampioen',
    woorden: [w('ijs', ['ij', 's']), w('geit', ['g', 'ei', 't'])],
  }];
  return { levels, uitdagingen };
}

test('the uitdaging after level 12 opens once level 12 is passed', () => {
  const opslag = maakGeheugenOpslag();
  const spel = maakSpel({ woordenlijst: lijstMetLaatsteUitdaging(), opslag, random: vasteRandom(5) });
  kiesNieuweSpeler(spel);
  haalLevels(spel, 11);
  assert.equal(spel.toestand().speler.hoogsteLevel, 12);
  assert.equal(spel.uitdagingen()[0].open, false);

  spel.startRonde(12);
  speelRondeUit(spel, ['twee-keer-fout', 'twee-keer-fout']);
  assert.equal(spel.uitdagingen()[0].open, false, 'two fouten: level 12 not passed yet');

  spel.startRonde(12);
  speelRondeUit(spel);
  assert.equal(spel.uitdagingen()[0].open, true);
  assert.equal(spel.toestand().speler.hoogsteLevel, 12);

  // Remembered after reopening the game.
  const opnieuw = maakSpel({ woordenlijst: lijstMetLaatsteUitdaging(), opslag, random: vasteRandom(6) });
  opnieuw.kiesSpeler(opnieuw.spelers()[0].id);
  assert.equal(opnieuw.uitdagingen()[0].open, true);
});

test('a gouden sticker is kept after reopening the game', () => {
  const opslag = maakGeheugenOpslag();
  const spel = maak({}, opslag);
  haalLevels(spel, 3);
  spel.startUitdaging(1);
  speelRondeUit(spel);

  const opnieuw = maakSpel({ woordenlijst: lijstMet({}), stickers: ['vlinder', 'zebra'], opslag, random: vasteRandom(4) });
  opnieuw.kiesSpeler(opnieuw.spelers()[0].id);
  assert.equal(opnieuw.uitdagingen()[0].gehaald, true);
});
