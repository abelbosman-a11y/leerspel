const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakRekenspel, LEVELS_PER_SPOOR } = require('../js/rekenspel.js');
const { maakSpel } = require('../js/spel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { vasteRandom, testWoordenlijst, tweeGetallen } = require('./helpers.js');

const SPOREN = {
  tijden: [
    { drieSterren: 15, tweeSterren: 30 },
    { drieSterren: 10, tweeSterren: 20 },
    { drieSterren: 6, tweeSterren: 12 },
    { drieSterren: 4, tweeSterren: 8 },
  ],
  sporen: [
    { spoor: 1, soort: 'plus', tot: 10 },
    { spoor: 2, soort: 'min', tot: 10, voorbeeld: '7−3' },
    { spoor: 3, soort: 'plus', tot: 10, tijden: [
      { drieSterren: 20, tweeSterren: 40 },
      { drieSterren: 20, tweeSterren: 40 },
      { drieSterren: 20, tweeSterren: 40 },
      { drieSterren: 20, tweeSterren: 40 },
    ] },
  ],
};

// The progress of one speler, saved the way the spel module would.
function maakVoortgang(begin = {}) {
  const data = { voortgang: JSON.parse(JSON.stringify(begin)), bewaard: 0 };
  return {
    data,
    lees: () => data.voortgang,
    bewaar: () => data.bewaard++,
  };
}

function maakKlok() {
  let nu = 0;
  const klok = () => nu * 1000;
  klok.wacht = (seconden) => (nu += seconden);
  return klok;
}

function maak(voortgang = maakVoortgang()) {
  const klok = maakKlok();
  const reken = maakRekenspel({ sporen: SPOREN, random: vasteRandom(1), klok, voortgang });
  return { reken, klok, voortgang };
}

// Play a whole ronde: each som right after the given seconds (an array, one per som), or
// wrong where the seconds are null. Replayed sommen are answered right.
function speelRonde(reken, klok, seconden) {
  let i = 0;
  while (reken.toestand().fase === 'som') {
    const t = reken.toestand();
    const tijd = t.inHerhaalstapel ? 1 : seconden[i++];
    klok.wacht(tijd === null ? 1 : tijd);
    const antwoord = tijd === null ? t.som.antwoord + 1 : t.som.antwoord;
    for (const c of String(antwoord)) reken.typCijfer(Number(c));
    reken.drukOk();
    reken.volgendeSom();
  }
  return reken.toestand();
}

const ALLES_SNEL = Array(8).fill(1); // 24 stars
const NET_GENOEG = [1, 1, 1, 1, 20, 20, 20, 20]; // 4×3 + 4×2 = 20 stars
const NET_TE_WEINIG = [1, 1, 1, 20, 20, 20, 20, 20]; // 3×3 + 5×2 = 19 stars

function open(reken) {
  return reken.sporenOverzicht().map((s) => s.levels.filter((l) => l.open).map((l) => l.level));
}

test('a new speler can play only level 1 of spoor 1', () => {
  const { reken } = maak();
  assert.equal(LEVELS_PER_SPOOR, 4);
  assert.deepEqual(open(reken), [[1], [], []]);
  assert.throws(() => reken.startRonde(1, 2));
  assert.throws(() => reken.startRonde(2, 1));
});

test('passing level 1 opens level 2 of the spoor and level 1 of the next spoor', () => {
  const { reken, klok, voortgang } = maak();
  reken.startRonde(1, 1);
  const klaar = speelRonde(reken, klok, NET_GENOEG);
  assert.equal(klaar.sterren, 20);
  assert.equal(klaar.gehaald, true);
  assert.deepEqual(klaar.nieuweLevels, [{ spoor: 1, level: 2 }, { spoor: 2, level: 1 }]);
  assert.deepEqual(open(reken), [[1, 2], [1], []]);
  assert.ok(voortgang.data.bewaard > 0, 'saved');
});

test('19 stars is not enough', () => {
  const { reken, klok } = maak();
  reken.startRonde(1, 1);
  const klaar = speelRonde(reken, klok, NET_TE_WEINIG);
  assert.equal(klaar.sterren, 19);
  assert.equal(klaar.gehaald, false);
  assert.deepEqual(klaar.nieuweLevels, []);
  assert.deepEqual(open(reken), [[1], [], []]);
});

test('passing level 2 or 3 opens the next level of the spoor only; level 4 opens nothing', () => {
  const { reken, klok } = maak(maakVoortgang({ hoogsteLevel: { 1: 4, 2: 1 } }));
  reken.startRonde(2, 1);
  speelRonde(reken, klok, ALLES_SNEL);
  reken.startRonde(2, 2);
  assert.deepEqual(speelRonde(reken, klok, ALLES_SNEL).nieuweLevels, [{ spoor: 2, level: 3 }]);
  reken.startRonde(1, 4);
  assert.deepEqual(speelRonde(reken, klok, ALLES_SNEL).nieuweLevels, []);
  assert.deepEqual(open(reken), [[1, 2, 3, 4], [1, 2, 3], [1]]);
});

test('the last spoor opens no spoor after it', () => {
  const { reken, klok } = maak(maakVoortgang({ hoogsteLevel: { 1: 1, 2: 1, 3: 1 } }));
  reken.startRonde(3, 1);
  assert.deepEqual(speelRonde(reken, klok, ALLES_SNEL).nieuweLevels, [{ spoor: 3, level: 2 }]);
});

test('replaying an easier level never closes anything', () => {
  const { reken, klok } = maak(maakVoortgang({ hoogsteLevel: { 1: 3, 2: 1 } }));
  reken.startRonde(1, 1);
  assert.deepEqual(speelRonde(reken, klok, ALLES_SNEL).nieuweLevels, []);
  reken.startRonde(1, 1);
  speelRonde(reken, klok, Array(8).fill(null));
  assert.deepEqual(open(reken), [[1, 2, 3], [1], []]);
});

test('only first answers count: right answers in the replay do not help', () => {
  const { reken, klok } = maak();
  reken.startRonde(1, 1);
  // 6 fast (18 stars) and 2 wrong, both right in the replay: still 18.
  const klaar = speelRonde(reken, klok, [1, 1, 1, null, 1, 1, null, 1]);
  assert.equal(klaar.sterren, 18);
  assert.equal(klaar.gehaald, false);
});

test('a spoor can have its own time limits', () => {
  const { reken, klok } = maak(maakVoortgang({ hoogsteLevel: { 3: 1 } }));
  reken.startRonde(3, 1);
  klok.wacht(18);
  for (const c of String(reken.toestand().som.antwoord)) reken.typCijfer(Number(c));
  assert.equal(reken.drukOk().sterren, 3);
});

test('subtracting up to 10 never goes below 0', () => {
  const { reken, klok } = maak(maakVoortgang({ hoogsteLevel: { 2: 1 } }));
  reken.startRonde(2, 1);
  while (reken.toestand().fase === 'som') {
    const { a, teken, b, antwoord } = tweeGetallen(reken.toestand().som);
    assert.equal(teken, '−');
    assert.equal(a - b, antwoord);
    assert.ok(a <= 10 && antwoord >= 0 && b >= 1);
    klok.wacht(1);
    for (const c of String(antwoord)) reken.typCijfer(Number(c));
    reken.drukOk();
    reken.volgendeSom();
  }
});

test('rekenspel progress is saved with the speler and kept apart from the letterspel', () => {
  const opslag = maakGeheugenOpslag();
  const spel = maakSpel({ woordenlijst: testWoordenlijst, opslag, random: vasteRandom(1) });
  const sam = spel.voegSpelerToe('Sam', 'uil');
  spel.voegSpelerToe('Daan', 'vos');
  spel.kiesSpeler(sam);
  const voortgang = spel.rekenOpslag;
  const klok = maakKlok();
  const reken = maakRekenspel({ sporen: SPOREN, random: vasteRandom(1), klok, voortgang });
  reken.startRonde(1, 1);
  speelRonde(reken, klok, ALLES_SNEL);

  // Reopen the game: Sam's rekenspel progress is there, her letterspel is untouched, Daan has none.
  const weer = maakSpel({ woordenlijst: testWoordenlijst, opslag, random: vasteRandom(1) });
  const weerVoortgang = weer.rekenOpslag;
  const weerReken = maakRekenspel({ sporen: SPOREN, random: vasteRandom(1), klok, voortgang: weerVoortgang });
  weer.kiesSpeler(sam);
  assert.deepEqual(open(weerReken), [[1, 2], [1], []]);
  assert.equal(weer.spelers()[0].hoogsteLevel, 1);
  weer.kiesSpeler(weer.spelers()[1].id);
  assert.deepEqual(open(weerReken), [[1], [], []]);
});

test('without a speler no ronde can start', () => {
  const { reken } = maak({ lees: () => null, bewaar() {} });
  assert.throws(() => reken.startRonde(1, 1));
});

test('the end of a ronde says which level of this spoor is next and which new spoor opened', () => {
  const { reken, klok } = maak();
  reken.startRonde(1, 1);
  const klaar = speelRonde(reken, klok, ALLES_SNEL);
  assert.deepEqual(klaar.volgendLevel, { spoor: 1, level: 2 });
  assert.deepEqual(klaar.nieuweSporen, [{ spoor: 2, voorbeeld: '7−3' }]);

  reken.startRonde(1, 1);
  const weer = speelRonde(reken, klok, ALLES_SNEL);
  assert.equal(weer.volgendLevel, null, 'nothing newly opened');
  assert.deepEqual(weer.nieuweSporen, []);
});
