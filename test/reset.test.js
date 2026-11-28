const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakSpel } = require('../js/spel.js');
const { maakRekenspel } = require('../js/rekenspel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { vasteRandom, testWoordenlijst, speelWoord } = require('./helpers.js');

const SPOREN = {
  tijden: [
    { drieSterren: 15, tweeSterren: 30 },
    { drieSterren: 10, tweeSterren: 20 },
    { drieSterren: 6, tweeSterren: 12 },
    { drieSterren: 4, tweeSterren: 8 },
  ],
  sporen: [{ spoor: 1, soort: 'plus', tot: 10, voorbeeld: '3+4' }, { spoor: 2, soort: 'min', tot: 10, voorbeeld: '7−3' }],
};

function open(opslag) {
  const spel = maakSpel({ woordenlijst: testWoordenlijst, stickers: ['vlinder'], opslag, random: vasteRandom(1) });
  const reken = maakRekenspel({ sporen: SPOREN, stickers: ['taxi'], random: vasteRandom(1), klok: () => 0, voortgang: spel.rekenOpslag });
  return { spel, reken };
}

function speelLetterRonde(spel) {
  spel.startRonde(1);
  speelWoord(spel, 'tweede-keer-goed'); // one oefenwoord
  while (spel.toestand().fase === 'woord') speelWoord(spel, 'goed');
}

function speelRekenRonde(reken) {
  reken.startRonde(1, 1);
  while (reken.toestand().fase === 'som') {
    for (const c of String(reken.toestand().som.antwoord)) reken.typCijfer(Number(c));
    reken.drukOk();
    reken.volgendeSom();
  }
}

// Sam and Daan have both played both spellen.
function tweeSpelers() {
  const opslag = maakGeheugenOpslag();
  const { spel, reken } = open(opslag);
  const sam = spel.voegSpelerToe('Sam', 'uil');
  const daan = spel.voegSpelerToe('Daan', 'vos');
  for (const id of [sam, daan]) {
    spel.kiesSpeler(id);
    speelLetterRonde(spel);
    speelRekenRonde(reken);
  }
  return { opslag, sam, daan };
}

const tel = (boek) => boek.reduce((som, s) => som + s.aantal, 0);
const openRekenLevels = (reken) => reken.sporenOverzicht().flatMap((s) => s.levels.filter((l) => l.open)).length;

test('starting the letterspel over clears only that spel for that speler', () => {
  const { opslag, sam, daan } = tweeSpelers();
  open(opslag).spel.startSpelOpnieuw(sam, 'letterspel');

  // Also after reopening the game.
  const weer = open(opslag);
  weer.spel.kiesSpeler(sam);
  const samNu = weer.spel.spelers().find((s) => s.id === sam);
  assert.equal(samNu.hoogsteLevel, 1);
  assert.deepEqual(samNu.oefenwoorden, []);
  assert.equal(tel(weer.spel.stickerboek()), 0);
  assert.equal(tel(weer.reken.stickerboek()), 1, 'her rekenspel is untouched');
  assert.equal(openRekenLevels(weer.reken), 3);

  weer.spel.kiesSpeler(daan);
  assert.equal(weer.spel.spelers().find((s) => s.id === daan).hoogsteLevel, 2, 'Daan is untouched');
  assert.equal(tel(weer.spel.stickerboek()), 1);
});

test('starting the rekenspel over clears only that spel for that speler', () => {
  const { opslag, sam, daan } = tweeSpelers();
  open(opslag).spel.startSpelOpnieuw(sam, 'rekenspel');

  const weer = open(opslag);
  weer.spel.kiesSpeler(sam);
  assert.equal(tel(weer.reken.stickerboek()), 0);
  assert.equal(openRekenLevels(weer.reken), 1, 'only level 1 of spoor 1 again');
  assert.equal(weer.spel.spelers().find((s) => s.id === sam).hoogsteLevel, 2, 'her letterspel is untouched');

  weer.spel.kiesSpeler(daan);
  assert.equal(openRekenLevels(weer.reken), 3, 'Daan is untouched');
});

test('starting over stops a ronde of that spel that was going on', () => {
  const { opslag, sam } = tweeSpelers();
  const { spel } = open(opslag);
  spel.kiesSpeler(sam);
  spel.startRonde(1);
  spel.startSpelOpnieuw(sam, 'letterspel');
  assert.equal(spel.toestand().fase, 'geen-ronde');
});

test('an unknown spel or speler changes nothing', () => {
  const { opslag, sam } = tweeSpelers();
  const voor = JSON.stringify(opslag.laad());
  const { spel } = open(opslag);
  assert.throws(() => spel.startSpelOpnieuw(sam, 'schaakspel'));
  spel.startSpelOpnieuw(999, 'letterspel');
  assert.equal(JSON.stringify(opslag.laad()), voor);
});
