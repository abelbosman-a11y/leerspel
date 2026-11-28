const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakRekenspel, LEVELS_PER_SPOOR } = require('../js/rekenspel.js');
const { vasteRandom, leesData, tweeGetallen } = require('./helpers.js');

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
      gezien.add(som.regel.join(' '));
      sommen.push(som);
      for (const c of String(som.antwoord)) reken.typCijfer(Number(c));
      reken.drukOk();
      reken.volgendeSom();
    }
    assert.equal(gezien.size, 8, `spoor ${spoor}: 8 different sommen in a ronde`);
  }
  return sommen;
}

// Fill in the answer and check that both sides of '=' are equal, working left to right
// (independently of the rekenspel module).
function klopt(som) {
  const delen = som.regel.map((deel) => (deel === '?' ? som.antwoord : deel));
  const is = delen.indexOf('=');
  const reken = (stukken) => {
    let totaal = Number(stukken[0]);
    for (let i = 1; i < stukken.length; i += 2) {
      const getal = Number(stukken[i + 1]);
      if (stukken[i] === '+') totaal += getal;
      else if (stukken[i] === '−') totaal -= getal;
      else if (stukken[i] === '×') totaal *= getal;
      else if (stukken[i] === ':') totaal /= getal;
      else throw new Error('teken ' + stukken[i]);
    }
    return totaal;
  };
  return reken(delen.slice(0, is)) === reken(delen.slice(is + 1));
}

// Every som of the spoor has one place for the answer, is right, has an answer from 0 to 100,
// and fits the spoor's rule `volgtRegel`.
function checkRegels(spoor, volgtRegel) {
  const sommen = sommenVan(spoor);
  for (const som of sommen) {
    assert.equal(som.regel.filter((deel) => deel === '?').length, 1, som.regel.join(' '));
    assert.ok(klopt(som), som.regel.join(' ') + ' → ' + som.antwoord);
    assert.ok(som.antwoord >= 0 && som.antwoord <= 100, som.regel.join(' '));
    assert.ok(volgtRegel(som), `spoor ${spoor}: ${som.regel.join(' ')}`);
  }
  return sommen;
}

// The same for a spoor of sommen with two numbers, checking `volgtRegel` on their parts.
function checkSpoor(spoor, volgtRegel) {
  return checkRegels(spoor, (som) => volgtRegel(tweeGetallen(som))).map(tweeGetallen);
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

// --- sporen 7 to 10 -------------------------------------------------------

const getallen = (som) => som.regel.filter((deel) => /^\d+$/.test(deel)).map(Number);

test('every som of every spoor has a regel with one place for the answer', () => {
  for (const spoor of SPOREN.sporen) checkRegels(spoor.spoor, () => true);
});

test('spoor 7: sommen with a gap up to 10', () => {
  const sommen = checkRegels(7, (som) => som.regel.indexOf('?') < som.regel.indexOf('=')
    && getallen(som).every((getal) => getal >= 1 && getal <= 10));
  assert.ok(beide(sommen.map((som) => ({ teken: som.regel[1] }))), 'both + and −');
});

test('spoor 8: adding three numbers', () => {
  checkRegels(8, (som) => som.regel.filter((deel) => deel === '+').length === 2 && som.regel.at(-1) === '?'
    && getallen(som).every((getal) => getal >= 1 && getal <= 9) && som.antwoord <= 20);
});

test('spoor 9: tens up to 100', () => {
  const sommen = checkRegels(9, (som) => getallen(som).concat(som.antwoord).every((getal) => getal % 10 === 0 && getal <= 100)
    && som.antwoord >= 10);
  assert.ok(beide(sommen.map((som) => ({ teken: som.regel[1] }))), 'both + and −');
});

test('spoor 10: dividing by the tables of 1, 2, 5 and 10, always without remainder', () => {
  const { tafels } = zoekSpoor(10);
  checkRegels(10, (som) => som.regel[1] === ':' && tafels.includes(Number(som.regel[2]))
    && Number.isInteger(som.antwoord) && som.antwoord >= 1 && som.antwoord <= 10);
});
