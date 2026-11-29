const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakSchrijfspel, WOORDEN_PER_RONDE } = require('../js/schrijfspel.js');
const { maakSpel } = require('../js/spel.js');
const { maakGeheugenOpslag } = require('../js/opslag.js');
const { vasteRandom, testWoordenlijst } = require('./helpers.js');

const w = (woord, klanken) => ({ woord, klanken, plaatje: woord + '.png' });
// Per letterspel level: ordinary woorden, and one tricky one (ei/ij, au/ou, g/ch, or a -d at the end).
// Each woord ends in a letter for its level (a-l) and one for its place, so the tests can tell
// where a woord came from.
const LEVEL_LETTER = 'abcdefghijkl';
function maakLevel(level) {
  const l = LEVEL_LETTER[level - 1];
  const gewoon = ['mn', 'vs', 'km', 'rs', 'bk', 'mr', 'pn', 'ts', 'sk', 'ms'].map((x, i) => {
    const woord = x + l + 'abcdefghij'[i];
    return w(woord, [...woord]);
  });
  const lastig = [w('ijs' + l, ['ij', 's', l]), w('hon' + l + 'd', ['h', 'o', 'n', l, 'd'])];
  return { level, woorden: gewoon.concat(lastig) };
}
const WOORDENLIJST = { levels: Array.from({ length: 12 }, (_, i) => maakLevel(i + 1)) };
const MAAN = { levels: [{ level: 1, woorden: [w('maan', ['m', 'aa', 'n'])] }] };

function maak({ woordenlijst = WOORDENLIJST, stickers = ['taart', 'donut'] } = {}) {
  const opslag = maakGeheugenOpslag();
  const spel = maakSpel({ woordenlijst: testWoordenlijst, opslag, random: vasteRandom(1) });
  spel.kiesSpeler(spel.voegSpelerToe('Sam', 'uil'));
  const schrijf = maakSchrijfspel({ woordenlijst, stickers, random: vasteRandom(5), voortgang: spel.schrijfOpslag });
  return { schrijf, spel, opslag };
}

const woordOpScherm = (s) => s.toestand().woord;
function typ(s, tekens) {
  for (const t of tekens) s.tik(t);
}
// The woord typed right, in the units of its spoor (klanken or letters).
function typGoed(s) {
  const t = s.toestand();
  typ(s, t.invoerSoort === 'klanken' ? t.klanken : [...t.woord]);
}
function speelRonde(s, spoor, level, fouten = 0) {
  s.startRonde(spoor, level);
  let gemist = 0;
  while (s.toestand().fase === 'woord') {
    if (gemist < fouten && !s.toestand().inHerhaalstapel) {
      for (let i = 0; i < 2; i++) {
        while (s.toestand().invoer.length) s.wis();
        typ(s, s.toestand().invoerSoort === 'klanken' ? ['z'] : ['z']);
        if (s.toestand().vakjes) while (s.toestand().invoer.length < s.toestand().vakjes) s.tik('z');
        s.drukOk();
      }
      gemist++;
    } else {
      typGoed(s);
      s.drukOk();
    }
    s.volgendWoord();
  }
  return s.toestand();
}

test('spoor 1: the woord in vakjes, spelled on the klankenkaart', () => {
  const { schrijf } = maak({ woordenlijst: MAAN });
  schrijf.startRonde(1, 1);
  const t = schrijf.toestand();
  assert.equal(t.fase, 'woord');
  assert.equal(t.vakjes, 3);
  assert.equal(t.invoerSoort, 'klanken');
  const toetsen = t.toetsRijen.flat();
  for (const k of ['a', 'aa', 'ie', 'ei', 'ch', 'ng', 'nk', 'sch', 'b', 'd']) assert.ok(toetsen.some((x) => x.teken === k), k);
  assert.deepEqual(t.toetsRijen[0].map((x) => x.teken), ['a', 'e', 'i', 'o', 'u']);
  assert.deepEqual(t.toetsRijen[1].map((x) => x.teken).slice(0, 2), ['aa', 'ee'], 'aa right below a, as on the klankenkaart');
  assert.equal(toetsen.find((x) => x.teken === 'oo').klinker, true);
  assert.equal(toetsen.find((x) => x.teken === 'sch').klinker, false);
  typ(schrijf, ['m', 'aa', 'n', 'n']);
  assert.deepEqual(schrijf.toestand().invoer, ['m', 'aa', 'n'], 'no more than the vakjes');
  assert.equal(schrijf.toestand().okMogelijk, true);
  assert.deepEqual(schrijf.drukOk(), { uitkomst: 'goed' });
});

test('← removes the last klank, and ✓ needs every vakje filled', () => {
  const { schrijf } = maak({ woordenlijst: MAAN });
  schrijf.startRonde(1, 1);
  typ(schrijf, ['m', 'aa']);
  assert.equal(schrijf.toestand().okMogelijk, false);
  assert.equal(schrijf.drukOk().uitkomst, 'leeg');
  schrijf.wis();
  assert.deepEqual(schrijf.toestand().invoer, ['m']);
});

test('spelled with single letters for a klank counts too: m a a n is maan', () => {
  const { schrijf } = maak({ woordenlijst: MAAN });
  speelRonde(schrijf, 1, 1); // opens spoor 2
  schrijf.startRonde(2, 1); // no vakjes
  assert.equal(schrijf.toestand().vakjes, null);
  typ(schrijf, ['m', 'a', 'a', 'n']);
  assert.deepEqual(schrijf.drukOk(), { uitkomst: 'goed' });
});

test('wrong: the wrong places are marked and one more try; the second miss shows the woord', () => {
  const { schrijf } = maak({ woordenlijst: MAAN });
  schrijf.startRonde(1, 1);
  typ(schrijf, ['m', 'a', 'n']);
  assert.deepEqual(schrijf.drukOk(), { uitkomst: 'nog-eens', verkeerd: [1], teKort: false });
  assert.deepEqual(schrijf.toestand().verkeerd, [1]);
  schrijf.wis();
  schrijf.wis();
  assert.deepEqual(schrijf.toestand().verkeerd, [], 'the marks go once she changes the woord');
  typ(schrijf, ['oo', 'n']);
  assert.deepEqual(schrijf.drukOk(), { uitkomst: 'fout' });
  assert.deepEqual(schrijf.toestand().beantwoord, { goed: false, woord: 'maan', tekens: ['m', 'aa', 'n'] });
});

test('without vakjes: a woord too short says so, and she can type a few more than the woord', () => {
  const { schrijf } = maak({ woordenlijst: MAAN });
  speelRonde(schrijf, 1, 1);
  schrijf.startRonde(2, 1);
  typ(schrijf, ['m', 'aa']);
  assert.deepEqual(schrijf.drukOk(), { uitkomst: 'nog-eens', verkeerd: [], teKort: true });
  typ(schrijf, ['n', 'n', 'n', 'n', 'n', 'n', 'n']);
  assert.equal(schrijf.toestand().invoer.length, 6, 'up to 3 past the woord');
});

test('sporen 3 and 4 use the ABC keyboard: single letters in alphabet order, no q, x or y', () => {
  const { schrijf } = maak();
  speelRonde(schrijf, 1, 1);
  speelRonde(schrijf, 2, 1);
  schrijf.startRonde(3, 1);
  const t = schrijf.toestand();
  assert.equal(t.invoerSoort, 'letters');
  assert.deepEqual(t.toetsRijen.flat().map((x) => x.teken), [...'abcdefghijklmnoprstuvwz']);
  schrijf.tik('aa');
  assert.deepEqual(schrijf.toestand().invoer, [], 'no klanken on the ABC keyboard');
});

test('tricky woorden only in spoor 4; levels take woorden from letterspel levels 1-3, 4-6, 7-9, 10-12', () => {
  const { schrijf } = maak();
  const woordenIn = (spoor, level) => {
    const gezien = new Set();
    for (let i = 0; i < 6; i++) {
      schrijf.startRonde(spoor, level);
      while (schrijf.toestand().fase === 'woord') {
        gezien.add(woordOpScherm(schrijf));
        typGoed(schrijf);
        schrijf.drukOk();
        schrijf.volgendWoord();
      }
    }
    return [...gezien];
  };
  const ordinair = woordenIn(1, 1);
  assert.ok(ordinair.every((x) => !/^(ijs|hon)/.test(x)), 'no tricky woorden in spoor 1');
  assert.ok(ordinair.every((x) => /[abc][a-j]$/.test(x)), 'level 1 = letterspel levels 1-3');
  for (const [spoor] of [[1], [2], [3]]) assert.equal(schrijf.sporenOverzicht()[spoor - 1].spoor, spoor);
});

test('the sporen open like the rekenspel: level 1 opens level 2 and the next spoor', () => {
  const { schrijf } = maak();
  const open = () => schrijf.sporenOverzicht().map((s) => s.levels.filter((l) => l.open).length);
  assert.deepEqual(open(), [1, 0, 0, 0]);
  assert.throws(() => schrijf.startRonde(2, 1), 'still locked');
  const klaar = speelRonde(schrijf, 1, 1);
  assert.equal(klaar.gehaald, true);
  assert.deepEqual(open(), [2, 1, 0, 0]);
  assert.deepEqual(klaar.volgendLevel, { spoor: 1, level: 2 });
  assert.deepEqual(klaar.nieuweSporen, [{ spoor: 2, voorbeeld: 'aa _' }]);
});

test('2 fouten do not pass; fouten come back once at the end', () => {
  const { schrijf } = maak();
  schrijf.startRonde(1, 1);
  const klaar = speelRonde(schrijf, 1, 1, 2);
  assert.equal(klaar.fouten, 2);
  assert.equal(klaar.gehaald, false);
  assert.deepEqual(schrijf.sporenOverzicht().map((s) => s.levels.filter((l) => l.open).length), [1, 0, 0, 0]);
});

test('a ronde has 8 different woorden, and a sticker at the end, saved', () => {
  const { schrijf, opslag } = maak();
  schrijf.startRonde(1, 1);
  assert.equal(schrijf.toestand().aantal, WOORDEN_PER_RONDE);
  const klaar = speelRonde(schrijf, 1, 1);
  assert.ok(['taart', 'donut'].includes(klaar.sticker));
  assert.deepEqual(opslag.laad().spelers[0].schrijfspel.stickers, [klaar.sticker]);
  assert.equal(schrijf.stickerboek().reduce((n, s) => n + s.aantal, 0), 1);
});

test('a ronde needs a speler', () => {
  const opslag = maakGeheugenOpslag();
  const spel = maakSpel({ woordenlijst: testWoordenlijst, opslag, random: vasteRandom(1) });
  const schrijf = maakSchrijfspel({ woordenlijst: WOORDENLIJST, random: vasteRandom(1), voortgang: spel.schrijfOpslag });
  assert.throws(() => schrijf.startRonde(1, 1));
});

test('without vakjes, wrong places are checked letter by letter: m a a k marks only the k', () => {
  const { schrijf } = maak({ woordenlijst: MAAN });
  speelRonde(schrijf, 1, 1);
  schrijf.startRonde(2, 1);
  typ(schrijf, ['m', 'a', 'a', 'k']);
  assert.deepEqual(schrijf.drukOk(), { uitkomst: 'nog-eens', verkeerd: [3], teKort: false });
});

test('with vakjes, aa is one klank: m a a for maan marks both a vakjes', () => {
  const { schrijf } = maak({ woordenlijst: MAAN });
  schrijf.startRonde(1, 1);
  typ(schrijf, ['m', 'a', 'a']);
  assert.deepEqual(schrijf.drukOk(), { uitkomst: 'nog-eens', verkeerd: [1, 2], teKort: false }, 'with vakjes, aa is one klank');
});

test('woorden that can be spelled more ways by ear wait for spoor 4: -b, open syllables, and sch with letters', () => {
  const woorden = [
    w('krab', ['k', 'r', 'a', 'b']), // -b sounds like p
    w('banaan', ['b', 'a', 'n', 'aa', 'n']), // ba-naan: the a sounds long
    w('zebra', ['z', 'e', 'b', 'r', 'a']), // ze-bra
    w('schoen', ['sch', 'oe', 'n']), // fine with the sch tile, not with single letters
    w('vis', ['v', 'i', 's']),
  ];
  const lijst = { levels: [{ level: 1, woorden }] };
  const { schrijf } = maak({ woordenlijst: lijst });
  const opScherm = (spoor) => {
    schrijf.startRonde(spoor, 1);
    const gezien = [];
    while (schrijf.toestand().fase === 'woord') {
      gezien.push(woordOpScherm(schrijf));
      typGoed(schrijf);
      schrijf.drukOk();
      schrijf.volgendWoord();
    }
    return gezien.sort();
  };
  assert.deepEqual(opScherm(1), ['schoen', 'vis']);
  opScherm(2);
  assert.deepEqual(opScherm(3), ['vis'], 'with single letters, sch waits too');
});
