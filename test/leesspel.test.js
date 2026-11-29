const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakLeesspel, VERHAALTJES_PER_RONDE } = require('../js/leesspel.js');
const { maakSpel } = require('../js/spel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { vasteRandom, testWoordenlijst } = require('./helpers.js');

// A small set of verhaaltjes: one foutje each, given by its sentence and word number (from 0).
// Its id is its first sentence: unique in this set.
function verhaaltje(zinnen, zin, woord, goed) {
  return { id: zinnen[0], zinnen, foutje: { zin, woord, goed } };
}
const TEST_VERHAALTJES = {
  levels: [
    {
      level: 1,
      verhaaltjes: [
        verhaaltje(['Tim heeft een kat.', 'De kas speelt met een bal.'], 1, 1, 'kat'),
        verhaaltje(['Ik zie een vis.', 'De vis zwemt in de bal.'], 1, 5, 'bak'),
        verhaaltje(['Mama zakt een taart.', 'De taart is heel lekker.'], 0, 1, 'bakt'),
        verhaaltje(['Wij gaan naar zee.', 'Ik neem mijn emmer bee.'], 1, 4, 'mee'),
        verhaaltje(['De zon is worm.', 'Ik eet een ijsje.'], 0, 3, 'warm'),
        verhaaltje(['Het regent.', 'Ik pak mijn jos.'], 1, 3, 'jas'),
      ],
    },
    { level: 2, verhaaltjes: [verhaaltje(['Een twee.', 'Drie fier.'], 1, 1, 'vier')] },
  ],
};

function maak({ stickers = ['zeester', 'krab'], klok = () => 0 } = {}) {
  const opslag = maakGeheugenOpslag();
  const spel = maakSpel({ woordenlijst: testWoordenlijst, opslag, random: vasteRandom(1) });
  spel.kiesSpeler(spel.voegSpelerToe('Sam', 'uil'));
  const lees = maakLeesspel({ verhaaltjes: TEST_VERHAALTJES, stickers, random: vasteRandom(4), klok, voortgang: spel.leesOpslag });
  return { lees, spel, opslag };
}

// Where the foutje of the verhaaltje on screen is: the state doesn't tell before it is answered,
// so the tests look it up in the test data by its sentences.
function foutjeVan(t) {
  const tekst = t.zinnen.map((zin) => zin.map((w) => w.tekst).join(' '));
  for (const level of TEST_VERHAALTJES.levels) {
    for (const v of level.verhaaltjes) if (v.zinnen.join('|') === tekst.join('|')) return v.foutje;
  }
  throw new Error('verhaaltje niet gevonden');
}

// A right word in the verhaaltje on screen (not the foutje).
function goedWoordVan(t) {
  const f = foutjeVan(t);
  return { zin: f.zin, woord: f.woord === 0 ? 1 : 0 };
}

function vind(lees) {
  const f = foutjeVan(lees.toestand());
  lees.tikWoord(f.zin, f.woord);
  return lees.drukOk();
}

function mis(lees, keer = 2) {
  let uitkomst;
  for (let i = 0; i < keer; i++) {
    const g = goedWoordVan(lees.toestand());
    lees.tikWoord(g.zin, g.woord);
    uitkomst = lees.drukOk();
  }
  return uitkomst;
}

function speelRonde(lees, fouten = 0) {
  lees.startRonde(1);
  let gemist = 0;
  while (lees.toestand().fase === 'verhaaltje') {
    if (gemist < fouten && !lees.toestand().inHerhaalstapel) {
      mis(lees);
      gemist++;
    } else {
      vind(lees);
    }
    lees.volgendVerhaaltje();
  }
  return lees.toestand();
}

test('a ronde has 5 verhaaltjes of the level, shown as sentences of words', () => {
  const { lees } = maak();
  lees.startRonde(1);
  const t = lees.toestand();
  assert.equal(t.fase, 'verhaaltje');
  assert.equal(t.aantal, VERHAALTJES_PER_RONDE);
  assert.equal(t.positie, 1);
  assert.ok(t.zinnen.length >= 2);
  assert.ok(t.zinnen.every((zin) => zin.every((w) => typeof w.tekst === 'string' && w.gemarkeerd === false)));
});

test('tapping a word marks it, another tap moves the mark, the same word again removes it', () => {
  const { lees } = maak();
  lees.startRonde(1);
  const gemarkeerd = () => lees.toestand().zinnen.flatMap((zin, z) => zin.map((w, i) => (w.gemarkeerd ? [z, i] : null))).filter(Boolean);
  assert.equal(lees.toestand().okMogelijk, false);
  lees.tikWoord(0, 1);
  assert.deepEqual(gemarkeerd(), [[0, 1]]);
  assert.equal(lees.toestand().okMogelijk, true);
  lees.tikWoord(1, 0);
  assert.deepEqual(gemarkeerd(), [[1, 0]]);
  lees.tikWoord(1, 0);
  assert.deepEqual(gemarkeerd(), []);
  assert.equal(lees.drukOk().uitkomst, 'leeg', '✓ needs a marked word');
});

test('finding the foutje: it turns into the right word', () => {
  const { lees } = maak();
  lees.startRonde(1);
  const f = foutjeVan(lees.toestand());
  const fout = lees.toestand().zinnen[f.zin][f.woord].tekst;
  lees.tikWoord(f.zin, f.woord);
  assert.deepEqual(lees.drukOk(), { uitkomst: 'goed' });
  const woord = lees.toestand().zinnen[f.zin][f.woord];
  assert.equal(woord.tekst, fout, 'the word on screen is still what was there');
  const leesteken = (fout.match(/[.,!?]+$/) || [''])[0];
  assert.deepEqual(woord.foutje, { gevonden: true, goed: f.goed + leesteken }, 'with the punctuation of the word on screen');
  assert.equal(lees.toestand().beantwoord.goed, true);
});

test('a right word marked: one more try, then the foutje is shown and it is a fout', () => {
  const { lees } = maak();
  lees.startRonde(1);
  const f = foutjeVan(lees.toestand());
  const g = goedWoordVan(lees.toestand());
  lees.tikWoord(g.zin, g.woord);
  assert.deepEqual(lees.drukOk(), { uitkomst: 'nog-eens', zin: g.zin, woord: g.woord });
  assert.equal(lees.toestand().beantwoord, null);
  assert.equal(lees.toestand().okMogelijk, false, 'the mark is gone after a miss');

  lees.tikWoord(g.zin, g.woord);
  assert.deepEqual(lees.drukOk(), { uitkomst: 'fout' });
  assert.equal(lees.toestand().beantwoord.goed, false);
  assert.equal(lees.toestand().zinnen[f.zin][f.woord].foutje.gevonden, false);
  lees.tikWoord(f.zin, f.woord);
  assert.equal(lees.toestand().zinnen[f.zin][f.woord].gemarkeerd, false, 'no more tapping once answered');
});

test('the second try can still find it', () => {
  const { lees } = maak();
  lees.startRonde(1);
  mis(lees, 1);
  assert.deepEqual(vind(lees), { uitkomst: 'goed' });
});

test('verhaaltjes missed come back once at the end of the ronde', () => {
  const { lees } = maak();
  lees.startRonde(1);
  mis(lees);
  const gemist = lees.toestand().zinnen.map((zin) => zin.map((w) => w.tekst).join(' '));
  lees.volgendVerhaaltje();
  for (let i = 1; i < VERHAALTJES_PER_RONDE; i++) {
    vind(lees);
    lees.volgendVerhaaltje();
  }
  const t = lees.toestand();
  assert.equal(t.fase, 'verhaaltje');
  assert.equal(t.inHerhaalstapel, true);
  assert.deepEqual(t.zinnen.map((zin) => zin.map((w) => w.tekst).join(' ')), gemist);
  mis(lees); // missed again: not a second time
  lees.volgendVerhaaltje();
  assert.equal(lees.toestand().fase, 'klaar');
  assert.equal(lees.toestand().fouten, 1);
});

test('next only after answering', () => {
  const { lees } = maak();
  lees.startRonde(1);
  lees.volgendVerhaaltje();
  assert.equal(lees.toestand().positie, 1);
});

test('stopping a ronde halfway', () => {
  const { lees } = maak();
  lees.startRonde(1);
  vind(lees);
  lees.stopRonde();
  assert.equal(lees.toestand().fase, 'geen-ronde');
});

test('a ronde needs a speler, and an existing open level', () => {
  const opslag = maakGeheugenOpslag();
  const spel = maakSpel({ woordenlijst: testWoordenlijst, opslag, random: vasteRandom(1) });
  const lees = maakLeesspel({ verhaaltjes: TEST_VERHAALTJES, random: vasteRandom(1), voortgang: spel.leesOpslag });
  assert.throws(() => lees.startRonde(1));
  spel.kiesSpeler(spel.voegSpelerToe('Sam', 'uil'));
  assert.throws(() => lees.startRonde(7));
  assert.throws(() => lees.startRonde(2), 'level 2 is still locked');
});

test('the end of a ronde: how many fouten, and a sticker, saved', () => {
  const { lees, opslag } = maak();
  const t = speelRonde(lees, 0);
  assert.equal(t.fase, 'klaar');
  assert.equal(t.fouten, 0);
  assert.ok(['zeester', 'krab'].includes(t.sticker));
  assert.deepEqual(opslag.laad().spelers[0].leesspel.stickers, [t.sticker]);
  assert.equal(speelRonde(lees, 0).sticker !== t.sticker, true, 'new stickers first');
});

test('at most 1 fout opens the next level, 2 fouten do not', () => {
  const { lees } = maak();
  assert.deepEqual(lees.levels().map((l) => l.open), [true, false]);
  const nietGehaald = speelRonde(lees, 2);
  assert.equal(nietGehaald.gehaald, false);
  assert.equal(nietGehaald.nieuwLevel, null);
  assert.deepEqual(lees.levels().map((l) => l.open), [true, false]);
  const gehaald = speelRonde(lees, 1);
  assert.equal(gehaald.gehaald, true);
  assert.equal(gehaald.nieuwLevel, 2);
  assert.deepEqual(lees.levels().map((l) => l.open), [true, true]);
  assert.equal(speelRonde(lees, 0).nieuwLevel, null, 'replaying an open level opens nothing new');
});

test('the stickerboek counts the leesspel stickers', () => {
  const { lees } = maak();
  speelRonde(lees);
  assert.deepEqual(lees.stickerboek().map((s) => s.aantal).reduce((a, b) => a + b), 1);
});

// The first sentence of every verhaaltje in the ronde, in order (the 5 before the herhaalstapel).
function eersteZinnen(lees) {
  const zinnen = [];
  lees.startRonde(1);
  while (lees.toestand().fase === 'verhaaltje') {
    zinnen.push(lees.toestand().zinnen[0].map((w) => w.tekst).join(' '));
    vind(lees);
    lees.volgendVerhaaltje();
  }
  return zinnen;
}

// The same speler on the same device, after closing and opening the game again.
function weerOpenen(opslag, klok) {
  const spel = maakSpel({ woordenlijst: testWoordenlijst, opslag, random: vasteRandom(1) });
  spel.kiesSpeler(spel.spelers()[0].id);
  return maakLeesspel({ verhaaltjes: TEST_VERHAALTJES, random: vasteRandom(9), klok, voortgang: spel.leesOpslag });
}

const LEVEL_1 = TEST_VERHAALTJES.levels[0].verhaaltjes.map((v) => v.zinnen[0]);

test('verhaaltjes she has not read yet come first, then the ones read longest ago', () => {
  let nu = 0;
  const { lees } = maak({ klok: () => ++nu });
  const level1 = TEST_VERHAALTJES.levels[0].verhaaltjes.map((v) => v.zinnen[0]);
  const eerste = eersteZinnen(lees);
  const tweede = eersteZinnen(lees);
  const nooitGezien = level1.filter((z) => !eerste.includes(z));
  assert.equal(nooitGezien.length, level1.length - VERHAALTJES_PER_RONDE);
  assert.ok(nooitGezien.every((z) => tweede.slice(0, nooitGezien.length).includes(z)), 'the new ones first');
  const daarna = tweede.slice(nooitGezien.length);
  assert.deepEqual(daarna, eerste.slice(0, daarna.length), 'then the ones read longest ago, oldest first');
});

test('what she has read is remembered after opening the game again', () => {
  let nu = 0;
  const klok = () => ++nu;
  const { lees, opslag } = maak({ klok });
  const eerste = eersteZinnen(lees);
  const ongelezen = LEVEL_1.find((z) => !eerste.includes(z));
  assert.equal(eersteZinnen(weerOpenen(opslag, klok))[0], ongelezen);
});

test('a verhaaltje read in a ronde that was stopped halfway also counts as read', () => {
  let nu = 0;
  const klok = () => ++nu;
  const { lees, opslag } = maak({ klok });
  lees.startRonde(1);
  const gelezen = lees.toestand().zinnen[0].map((w) => w.tekst).join(' ');
  vind(lees);
  lees.stopRonde();
  const volgende = eersteZinnen(weerOpenen(opslag, klok));
  assert.ok(!volgende.slice(0, LEVEL_1.length - 1).includes(gelezen), 'it comes last');
});

// --- "alles klopt": in a level that has verhaaltjes without a foutje --------------------

const ALLES_KLOPT_VERHAALTJES = {
  levels: [{
    level: 1,
    verhaaltjes: [
      { id: 'zonder', zinnen: ['De bal is rond.', 'Ik gooi hem hoog.'], foutje: null },
      { id: 'met', zinnen: ['De kat zit op de mot.', 'Ze slaapt.'], foutje: { zin: 0, woord: 5, goed: 'mat' } },
    ],
  }],
};

function maakAllesKlopt(eerst) {
  const opslag = maakGeheugenOpslag();
  const spel = maakSpel({ woordenlijst: testWoordenlijst, opslag, random: vasteRandom(1) });
  spel.kiesSpeler(spel.voegSpelerToe('Sam', 'uil'));
  const lees = maakLeesspel({ verhaaltjes: ALLES_KLOPT_VERHAALTJES, random: vasteRandom(1), voortgang: spel.leesOpslag });
  lees.startRonde(1);
  // Go to the verhaaltje this test is about (answering the other one on the way).
  const eersteZin = ALLES_KLOPT_VERHAALTJES.levels[0].verhaaltjes.find((v) => v.id === eerst).zinnen[0];
  for (let i = 0; lees.toestand().zinnen[0].map((w) => w.tekst).join(' ') !== eersteZin; i++) {
    assert.ok(i < 5, 'the verhaaltje comes up');
    lees.tikAllesKlopt();
    lees.drukOk();
    lees.drukOk();
    lees.tikAllesKlopt();
    lees.drukOk();
    lees.volgendVerhaaltje();
  }
  return lees;
}

test('a verhaaltje without a foutje: "alles klopt" and ✓ is right', () => {
  const lees = maakAllesKlopt('zonder');
  assert.equal(lees.toestand().allesKloptKnop, true);
  lees.tikAllesKlopt();
  assert.equal(lees.toestand().allesKloptGemarkeerd, true);
  assert.equal(lees.toestand().okMogelijk, true);
  assert.deepEqual(lees.drukOk(), { uitkomst: 'goed' });
  assert.deepEqual(lees.toestand().beantwoord, { goed: true, geenFoutje: true });
});

test('a verhaaltje without a foutje: a marked word is a miss, then "alles klopt" still finds it', () => {
  const lees = maakAllesKlopt('zonder');
  lees.tikWoord(0, 1);
  assert.deepEqual(lees.drukOk(), { uitkomst: 'nog-eens', zin: 0, woord: 1 });
  lees.tikAllesKlopt();
  assert.deepEqual(lees.drukOk(), { uitkomst: 'goed' });
});

test('a verhaaltje with a foutje: "alles klopt" is a miss, twice is a fout and the foutje is shown', () => {
  const lees = maakAllesKlopt('met');
  lees.tikAllesKlopt();
  assert.deepEqual(lees.drukOk(), { uitkomst: 'nog-eens', allesKlopt: true });
  assert.equal(lees.toestand().allesKloptGemarkeerd, false);
  lees.tikAllesKlopt();
  assert.deepEqual(lees.drukOk(), { uitkomst: 'fout' });
  assert.deepEqual(lees.toestand().zinnen[0][5].foutje, { gevonden: false, goed: 'mat.' });
});

test('"alles klopt" and a word share one mark', () => {
  const lees = maakAllesKlopt('zonder');
  lees.tikAllesKlopt();
  lees.tikWoord(1, 1);
  assert.equal(lees.toestand().allesKloptGemarkeerd, false);
  assert.equal(lees.toestand().zinnen[1][1].gemarkeerd, true);
  lees.tikAllesKlopt();
  assert.equal(lees.toestand().zinnen[1][1].gemarkeerd, false);
  lees.tikAllesKlopt();
  assert.equal(lees.toestand().okMogelijk, false, 'tapping it again removes the mark');
});

test('in a level where every verhaaltje has a foutje there is no "alles klopt"', () => {
  const { lees } = maak();
  lees.startRonde(1);
  assert.equal(lees.toestand().allesKloptKnop, false);
  lees.tikAllesKlopt();
  assert.equal(lees.toestand().okMogelijk, false);
});
