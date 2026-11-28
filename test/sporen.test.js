const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakRekenspel, LEVELS_PER_SPOOR } = require('../js/rekenspel.js');
const { vasteRandom, leesData } = require('./helpers.js');

// Unlike the other tests, these use the real sporen data: they check that every spoor in it
// asks the kind of som it promises.
const SPOREN = leesData('sporen.js');
const zoekSpoor = (nummer) => SPOREN.sporen.find((spoor) => spoor.spoor === nummer);

const ALLES_OPEN = {
  lees: () => ({ hoogsteLevel: Object.fromEntries(SPOREN.sporen.map((spoor) => [spoor.spoor, LEVELS_PER_SPOOR])) }),
  bewaar() {},
};

// Every som of 20 rondes of a spoor (each ronde has 8 different sommen).
function sommenVan(spoor) {
  const sommen = [];
  for (let seed = 1; seed <= 20; seed++) {
    const reken = maakRekenspel({ sporen: SPOREN, random: vasteRandom(seed), klok: () => 0, voortgang: ALLES_OPEN });
    reken.startRonde(spoor, 1);
    const gezien = new Set();
    while (reken.toestand().fase === 'som') {
      const som = reken.toestand().som;
      gezien.add(`${som.a}${som.teken}${som.b}`);
      sommen.push(som);
      for (const c of String(som.antwoord)) reken.typCijfer(Number(c));
      reken.drukOk();
      reken.volgendeSom();
    }
    assert.equal(gezien.size, 8, `spoor ${spoor}: 8 different sommen in a ronde`);
  }
  return sommen;
}

// Works the som out independently of the rekenspel module.
function uitkomst(som) {
  if (som.teken === '+') return som.a + som.b;
  if (som.teken === '−') return som.a - som.b;
  if (som.teken === '×') return som.a * som.b;
  throw new Error('teken ' + som.teken);
}

// Every som of the spoor is right, between 0 and 100, and fits the spoor's rule `volgtRegel`.
function checkSpoor(spoor, volgtRegel) {
  const sommen = sommenVan(spoor);
  for (const som of sommen) {
    assert.equal(uitkomst(som), som.antwoord, JSON.stringify(som));
    assert.ok(som.antwoord >= 0 && som.antwoord <= 100, JSON.stringify(som));
    assert.ok(volgtRegel(som), `spoor ${spoor}: ${som.a} ${som.teken} ${som.b}`);
  }
  return sommen;
}

const tiental = (getal) => Math.floor(getal / 10);
const beide = (sommen) => sommen.some((som) => som.teken === '+') && sommen.some((som) => som.teken === '−');

test('spoor 3: adding and subtracting up to 20 without crossing ten', () => {
  // A teen and a single digit, with the answer still in the same ten (10 to 19).
  const sommen = checkSpoor(3, (som) => som.a >= 11 && som.a <= 19 && som.b >= 1 && som.b <= 9 && tiental(som.antwoord) === 1);
  assert.ok(beide(sommen), 'both + and −');
});

test('spoor 4: adding and subtracting across ten', () => {
  const sommen = checkSpoor(4, (som) => (som.teken === '+'
    ? som.a <= 9 && som.b <= 9 && som.antwoord > 10
    : som.a > 10 && som.a <= 18 && som.b <= 9 && som.antwoord < 10));
  assert.ok(beide(sommen), 'both + and −');
});

for (const nummer of [5, 6]) {
  const { tafels } = zoekSpoor(nummer);
  test(`spoor ${nummer}: the tables of ${tafels.join(', ')}`, () => {
    const sommen = checkSpoor(nummer, (som) => som.teken === '×' && som.a >= 1 && som.a <= 10 && tafels.includes(som.b));
    assert.deepEqual([...new Set(sommen.map((som) => som.b))].sort((x, y) => x - y), [...tafels].sort((x, y) => x - y));
  });
}
