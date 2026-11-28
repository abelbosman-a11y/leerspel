const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakRekenspel } = require('../js/rekenspel.js');
const { maakSpel } = require('../js/spel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { vasteRandom, testWoordenlijst } = require('./helpers.js');

const SPOREN = {
  tijden: [
    { drieSterren: 15, tweeSterren: 30 },
    { drieSterren: 10, tweeSterren: 20 },
    { drieSterren: 6, tweeSterren: 12 },
    { drieSterren: 4, tweeSterren: 8 },
  ],
  sporen: [{ spoor: 1, soort: 'plus', tot: 10, voorbeeld: '3+4' }],
};
const STICKERS = ['raket', 'trein', 'taxi'];

function maak(voortgang) {
  let nu = 0;
  const klok = () => nu;
  klok.wacht = (s) => (nu += s * 1000);
  const reken = maakRekenspel({ sporen: SPOREN, stickers: STICKERS, random: vasteRandom(4), klok, voortgang });
  return { reken, klok };
}

function geheugen() {
  const data = {};
  return { data, lees: () => data, bewaar() {} };
}

// Every som answered after `seconden`; null = wrong.
function speelRonde(reken, klok, seconden = 1) {
  reken.startRonde(1, 1);
  while (reken.toestand().fase === 'som') {
    const t = reken.toestand();
    klok.wacht(seconden || 1);
    const antwoord = seconden === null && !t.inHerhaalstapel ? t.som.antwoord + 1 : t.som.antwoord;
    for (const c of String(antwoord)) reken.typCijfer(Number(c));
    reken.drukOk();
    reken.volgendeSom();
  }
  return reken.toestand();
}

test('every finished ronde earns one sticker, new ones first', () => {
  const voortgang = geheugen();
  const { reken, klok } = maak(voortgang);
  const gekregen = [];
  for (let i = 0; i < 3; i++) gekregen.push(speelRonde(reken, klok).sticker);
  assert.deepEqual([...gekregen].sort(), [...STICKERS].sort());
  assert.ok(STICKERS.includes(speelRonde(reken, klok).sticker), 'after all three, any sticker again');
  assert.equal(reken.stickerboek().reduce((som, s) => som + s.aantal, 0), 4);
});

test('a ronde that does not pass the level still earns a sticker', () => {
  const { reken, klok } = maak(geheugen());
  const klaar = speelRonde(reken, klok, null);
  assert.equal(klaar.gehaald, false);
  assert.ok(STICKERS.includes(klaar.sticker));
});

test('a stopped ronde earns no sticker', () => {
  const voortgang = geheugen();
  const { reken } = maak(voortgang);
  reken.startRonde(1, 1);
  reken.stopRonde();
  assert.deepEqual(reken.stickerboek().map((s) => s.aantal), [0, 0, 0]);
});

test('the stickerboek shows every sticker with how often the speler has it', () => {
  const { reken, klok } = maak(geheugen());
  assert.deepEqual(reken.stickerboek(), STICKERS.map((sticker) => ({ sticker, aantal: 0 })));
  for (let i = 0; i < 4; i++) speelRonde(reken, klok);
  const boek = reken.stickerboek();
  assert.deepEqual(boek.map((s) => s.sticker), STICKERS);
  assert.equal(boek.reduce((som, s) => som + s.aantal, 0), 4);
});

test('rekenspel stickers stay out of the letterspel stickerboek, also after reopening', () => {
  const opslag = maakGeheugenOpslag();
  const spel = maakSpel({ woordenlijst: testWoordenlijst, stickers: ['vlinder'], opslag, random: vasteRandom(1) });
  spel.kiesSpeler(spel.voegSpelerToe('Sam', 'uil'));
  const { reken, klok } = maak(spel.rekenOpslag);
  speelRonde(reken, klok);
  assert.deepEqual(spel.stickerboek().map((s) => s.aantal), [0]);
  assert.deepEqual(spel.spelers()[0].stickers, []);

  const weer = maakSpel({ woordenlijst: testWoordenlijst, stickers: ['vlinder'], opslag, random: vasteRandom(1) });
  weer.kiesSpeler(weer.spelers()[0].id);
  const { reken: weerReken } = maak(weer.rekenOpslag);
  assert.equal(weerReken.stickerboek().reduce((som, s) => som + s.aantal, 0), 1);
});
