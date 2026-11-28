const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakGezinsSync, gezinscodeUitLink } = require('../js/gezin.js');
const { maakSpel } = require('../js/spel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { idVan, vasteRandom, testWoordenlijst, speelWoord } = require('./helpers.js');

const kopie = (x) => JSON.parse(JSON.stringify(x));

// A pretend Firestore: one record per gezinscode, with a version that changes on every write.
function maakNepWolk() {
  const gezinnen = new Map();
  let schrijfTeller = 0;
  let offline = false;
  let voorVolgendeSchrijf = null;
  return {
    gezinnen,
    zetOffline(aan) { offline = aan; },
    // Runs `doe` just before the next write: another device that writes first.
    tussendoor(doe) { voorVolgendeSchrijf = doe; },
    async lees(code) {
      if (offline) throw new Error('geen internet');
      const g = gezinnen.get(code);
      return g ? { record: kopie(g.record), versie: g.versie } : null;
    },
    async schrijf(code, record, versie) {
      if (offline) throw new Error('geen internet');
      if (voorVolgendeSchrijf) {
        const doe = voorVolgendeSchrijf;
        voorVolgendeSchrijf = null;
        await doe();
      }
      const g = gezinnen.get(code);
      if ((g ? g.versie : null) !== versie) return { conflict: true };
      const nieuw = 'v' + ++schrijfTeller;
      gezinnen.set(code, { record: kopie(record), versie: nieuw });
      return { versie: nieuw };
    },
  };
}

// One phone or laptop: its own saved record and gezin, sharing through the wolk.
function apparaat(wolk, { magVervangen = () => true } = {}) {
  const opslag = maakGeheugenOpslag();
  let gezin = null;
  const gezinsGeheugen = { laad: () => gezin && { ...gezin }, bewaar: (g) => { gezin = { ...g }; } };
  const open = () => maakSpel({ woordenlijst: testWoordenlijst, stickers: ['vlinder', 'zebra'], opslag, random: vasteRandom(3) });
  const spel = open();
  const sync = maakGezinsSync({ wolk, spel, gezinsGeheugen, magVervangen: () => magVervangen() });
  return { spel, sync, opslag, gezinsGeheugen, open };
}

function speelRonde(spel, id) {
  spel.kiesSpeler(id);
  spel.startRonde(1);
  while (spel.toestand().fase === 'woord') speelWoord(spel, 'goed');
}

const namen = (spel) => spel.spelers().map((s) => s.naam).sort();
const level = (spel, naam) => spel.spelers().find((s) => s.naam === naam).hoogsteLevel;

test('making a gezin shares this device\'s spelers under a long secret code', async () => {
  const wolk = maakNepWolk();
  const laptop = apparaat(wolk);
  laptop.spel.voegSpelerToe('Sam', 'uil');
  assert.equal(laptop.sync.status(), 'geen-gezin');

  const code = await laptop.sync.maakGezin();
  assert.match(code, /^[a-z0-9]{24,}$/);
  assert.equal(laptop.sync.gezinscode(), code);
  assert.deepEqual(wolk.gezinnen.get(code).record.spelers.map((s) => s.naam), ['Sam']);
  assert.equal(laptop.sync.status(), 'gedeeld');
});

test('two gezinnen get different codes', async () => {
  const wolk = maakNepWolk();
  const codes = new Set();
  for (let i = 0; i < 10; i++) codes.add(await apparaat(wolk).sync.maakGezin());
  assert.equal(codes.size, 10);
});

test('a linked device gets the gezin\'s spelers and shares its own', async () => {
  const wolk = maakNepWolk();
  const laptop = apparaat(wolk);
  laptop.spel.voegSpelerToe('Sam', 'uil');
  const code = await laptop.sync.maakGezin();

  const telefoon = apparaat(wolk);
  telefoon.spel.voegSpelerToe('Daan', 'vos');
  telefoon.sync.koppel(code);
  assert.equal(await telefoon.sync.synchroniseer(), 'gedeeld');
  assert.deepEqual(namen(telefoon.spel), ['Daan', 'Sam']);

  await laptop.sync.synchroniseer();
  assert.deepEqual(namen(laptop.spel), ['Daan', 'Sam']);
  assert.equal(idVan(laptop.spel, 'Daan'), idVan(telefoon.spel, 'Daan'));
});

test('the same child on both devices becomes one speler with the best of both', async () => {
  const wolk = maakNepWolk();
  const laptop = apparaat(wolk);
  speelRonde(laptop.spel, laptop.spel.voegSpelerToe('Sam', 'uil')); // level 2 on the laptop
  const code = await laptop.sync.maakGezin();

  const telefoon = apparaat(wolk);
  telefoon.spel.voegSpelerToe('Sam', 'uil');
  telefoon.sync.koppel(code);
  await telefoon.sync.synchroniseer();
  assert.deepEqual(namen(telefoon.spel), ['Sam']);
  assert.equal(level(telefoon.spel, 'Sam'), 2);
  assert.equal(telefoon.gezinsGeheugen.laad().nogKoppelen, false, 'only the first sync matches by name');
});

test('a gezin made without internet still makes the same child one speler', async () => {
  const wolk = maakNepWolk();
  const laptop = apparaat(wolk);
  laptop.spel.voegSpelerToe('Sam', 'uil');
  wolk.zetOffline(true);
  const code = await laptop.sync.maakGezin(); // the link is shown, but nothing is written yet
  wolk.zetOffline(false);

  const telefoon = apparaat(wolk);
  telefoon.spel.voegSpelerToe('Sam', 'uil');
  telefoon.sync.koppel(code);
  await telefoon.sync.synchroniseer(); // the phone is first in the database

  await laptop.sync.synchroniseer();
  assert.deepEqual(namen(laptop.spel), ['Sam']);
  await telefoon.sync.synchroniseer();
  assert.deepEqual(namen(telefoon.spel), ['Sam']);
});

test('progress made on one device reaches the other with the next sync, also after reopening', async () => {
  const wolk = maakNepWolk();
  const laptop = apparaat(wolk);
  const sam = laptop.spel.voegSpelerToe('Sam', 'uil');
  const code = await laptop.sync.maakGezin();
  const telefoon = apparaat(wolk);
  telefoon.sync.koppel(code);
  await telefoon.sync.synchroniseer();

  speelRonde(telefoon.spel, sam);
  assert.equal(telefoon.sync.status(), 'niet-gedeeld', 'played since the last sync');
  await telefoon.sync.synchroniseer();
  assert.equal(telefoon.sync.status(), 'gedeeld');
  await laptop.sync.synchroniseer();
  assert.equal(level(laptop.spel, 'Sam'), 2);
  assert.equal(level(laptop.open(), 'Sam'), 2, 'saved on the laptop itself too');
});

test('when another device writes in between, nothing of either is lost', async () => {
  const wolk = maakNepWolk();
  const laptop = apparaat(wolk);
  laptop.spel.voegSpelerToe('Sam', 'uil');
  const code = await laptop.sync.maakGezin();
  const telefoon = apparaat(wolk);
  telefoon.sync.koppel(code);
  await telefoon.sync.synchroniseer();

  telefoon.spel.voegSpelerToe('Daan', 'vos');
  laptop.spel.voegSpelerToe('Mila', 'aap');
  wolk.tussendoor(() => laptop.sync.synchroniseer()); // the laptop writes just before the phone
  assert.equal(await telefoon.sync.synchroniseer(), 'gedeeld');
  await laptop.sync.synchroniseer();
  assert.deepEqual(namen(laptop.spel), ['Daan', 'Mila', 'Sam']);
  assert.deepEqual(namen(telefoon.spel), ['Daan', 'Mila', 'Sam']);
});

test('without internet the device plays on, and shares once it is back online', async () => {
  const wolk = maakNepWolk();
  const laptop = apparaat(wolk);
  const sam = laptop.spel.voegSpelerToe('Sam', 'uil');
  const code = await laptop.sync.maakGezin();

  wolk.zetOffline(true);
  speelRonde(laptop.spel, sam);
  assert.equal(await laptop.sync.synchroniseer(), 'niet-gedeeld');
  assert.equal(laptop.sync.status(), 'niet-gedeeld');
  assert.equal(level(laptop.spel, 'Sam'), 2);

  wolk.zetOffline(false);
  assert.equal(await laptop.sync.synchroniseer(), 'gedeeld');
  assert.equal(wolk.gezinnen.get(code).record.spelers[0].letterspel.hoogsteLevel, 2);
});

test('while a ronde is being played, other devices\' progress waits', async () => {
  const wolk = maakNepWolk();
  const laptop = apparaat(wolk);
  laptop.spel.voegSpelerToe('Sam', 'uil');
  const code = await laptop.sync.maakGezin();
  let bezig = true;
  const telefoon = apparaat(wolk, { magVervangen: () => !bezig });
  telefoon.spel.voegSpelerToe('Daan', 'vos');
  telefoon.sync.koppel(code);

  await telefoon.sync.synchroniseer();
  assert.deepEqual(namen(telefoon.spel), ['Daan'], 'not changed during the ronde');
  assert.deepEqual(wolk.gezinnen.get(code).record.spelers.map((s) => s.naam).sort(), ['Daan', 'Sam'], 'but shared');

  bezig = false;
  await telefoon.sync.synchroniseer();
  assert.deepEqual(namen(telefoon.spel), ['Daan', 'Sam']);
});

test('deleting a speler on one device deletes it on the other', async () => {
  const wolk = maakNepWolk();
  const laptop = apparaat(wolk);
  laptop.spel.voegSpelerToe('Sam', 'uil');
  const daan = laptop.spel.voegSpelerToe('Daan', 'vos');
  const code = await laptop.sync.maakGezin();
  const telefoon = apparaat(wolk);
  telefoon.sync.koppel(code);
  await telefoon.sync.synchroniseer();

  telefoon.spel.verwijderSpeler(daan);
  await telefoon.sync.synchroniseer();
  await laptop.sync.synchroniseer();
  assert.deepEqual(namen(laptop.spel), ['Sam']);
});

test('a chosen speler stays chosen when progress from another device comes in', async () => {
  const wolk = maakNepWolk();
  const laptop = apparaat(wolk);
  const sam = laptop.spel.voegSpelerToe('Sam', 'uil');
  const code = await laptop.sync.maakGezin();
  const telefoon = apparaat(wolk);
  telefoon.sync.koppel(code);
  await telefoon.sync.synchroniseer();
  speelRonde(telefoon.spel, sam);
  await telefoon.sync.synchroniseer();

  laptop.spel.kiesSpeler(sam);
  await laptop.sync.synchroniseer();
  assert.equal(laptop.spel.toestand().speler.hoogsteLevel, 2);
  assert.equal(laptop.spel.levels()[1].open, true);
});

test('without a gezin nothing is sent', async () => {
  const wolk = maakNepWolk();
  const laptop = apparaat(wolk);
  laptop.spel.voegSpelerToe('Sam', 'uil');
  assert.equal(await laptop.sync.synchroniseer(), 'geen-gezin');
  assert.equal(wolk.gezinnen.size, 0);
});

test('a link carries the gezinscode after #gezin=', () => {
  const code = 'abcdefghijklmnopqrstuvwxyz0123';
  assert.equal(gezinscodeUitLink('#gezin=' + code), code);
  assert.equal(gezinscodeUitLink(''), null);
  assert.equal(gezinscodeUitLink('#gezin=kort'), null);
  assert.equal(gezinscodeUitLink('#gezin=' + code.toUpperCase()), null);
  assert.equal(gezinscodeUitLink('#iets=' + code), null);
});
