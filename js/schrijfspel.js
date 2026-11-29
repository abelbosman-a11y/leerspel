// Schrijfspel: all rules of the schrijfspel (spelling a woord without the letterspel's hints).
// No screen or browser code.
// Needs js/stickerset.js (loaded first): the sticker set and shuffling it shares with the other spellen.
(function (root, factory) {
  const gedeeld = typeof module === 'object' && module.exports ? require('./stickerset.js') : root.Leerspel;
  const api = factory(gedeeld);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Leerspel = Object.assign(root.Leerspel || {}, api);
})(typeof self !== 'undefined' ? self : this, function (gedeeld) {
  'use strict';

  const { schud, maakStickerSet } = gedeeld;

  const WOORDEN_PER_RONDE = 8;
  const LEVELS_PER_SPOOR = 4;
  const POGINGEN = 2; // tries per woord before the right woord is shown
  const MAX_FOUTEN_OM_DOOR_TE_GAAN = 1;
  const EXTRA_ZONDER_VAKJES = 3; // without vakjes she may type this many more than the woord has

  // The klankenkaart as in her class, in rows: the short vowels with the long ones right below
  // them (aa under a), the other vowels, then the consonants.
  const KLINKER_RIJEN = [
    ['a', 'e', 'i', 'o', 'u'],
    ['aa', 'ee', 'ie', 'oo', 'uu'],
    ['oe', 'eu', 'ui', 'ei', 'ij'],
    ['au', 'ou'],
  ];
  const MEDEKLINKER_RIJEN = [
    ['b', 'c', 'd', 'f', 'g', 'h'],
    ['j', 'k', 'l', 'm', 'n', 'p'],
    ['r', 's', 't', 'v', 'w', 'z'],
    ['ch', 'ng', 'nk', 'sch'],
  ];
  const KLINKERS = KLINKER_RIJEN.flat();
  // Single letters in alphabet order, 5 a row (the last row leaves room for ← and ✓); q, x and y
  // are in none of her woorden.
  const ABC_RIJEN = ['abcde', 'fghij', 'klmno', 'prstu', 'vwz'].map((rij) => [...rij]);

  // Woorden that heard can be spelled more than one way only come in the last spoor, where she
  // learns how they are written: ei/ij, au/ou and g/ch sound the same; a -d or -b at the end
  // sounds like t or p; a short vowel at the end of a syllable sounds long (ba-naan, ze-bra); and
  // with single letters, sch can be heard as s-g.
  const DUBBEL_KLINKEND = ['ei', 'ij', 'au', 'ou', 'g', 'ch'];
  const KORTE_KLINKERS = ['a', 'e', 'i', 'o', 'u'];
  const isKlinker = (k) => KLINKERS.includes(k);

  function heeftOpenLettergreep(klanken) {
    const laatste = klanken[klanken.length - 1];
    if (['a', 'i', 'o', 'u'].includes(laatste)) return true; // zebra, kiwi: the end sounds long
    return klanken.some((k, i) => {
      if (!KORTE_KLINKERS.includes(k)) return false;
      const [een, twee, drie] = klanken.slice(i + 1);
      if (een && !isKlinker(een) && twee && isKlinker(twee)) return true; // ba-naan
      return Boolean(een && !isKlinker(een) && ['r', 'l'].includes(twee) && drie && isKlinker(drie)); // ze-bra
    });
  }

  function isLastig(w, invoer) {
    const k = w.klanken;
    return k.some((x) => DUBBEL_KLINKEND.includes(x))
      || ['d', 'b'].includes(k[k.length - 1])
      || heeftOpenLettergreep(k)
      || (invoer === 'letters' && k.includes('sch'));
  }

  // Each spoor takes a hint away. Its levels take the woorden of these letterspel levels.
  const GEWONE_LEVELS = [[1, 3], [4, 6], [7, 9], [10, 12]];
  // `voorbeeld`: what the spoor looks like, so she can tell them apart without reading.
  const SPOREN = [
    { spoor: 1, invoer: 'klanken', vakjes: true, lastig: false, levels: GEWONE_LEVELS, voorbeeld: 'aa ▢▢' },
    { spoor: 2, invoer: 'klanken', vakjes: false, lastig: false, levels: GEWONE_LEVELS, voorbeeld: 'aa _' },
    { spoor: 3, invoer: 'letters', vakjes: false, lastig: false, levels: GEWONE_LEVELS, voorbeeld: 'a b c' },
    // Fewer tricky woorden, so wider levels.
    { spoor: 4, invoer: 'letters', vakjes: false, lastig: true, levels: [[1, 3], [4, 6], [7, 12], [1, 12]], voorbeeld: 'ei ij' },
  ];

  // `woordenlijst`: the letterspel's woorden and pictures. `voortgang`: the chosen speler's
  // schrijfspel progress from the spel module (docs/adr/0002): `lees()` gives it (null without a
  // speler), `bewaar()` saves it. Progress: { hoogsteLevel: { <spoor>: <level> }, stickers }.
  function maakSchrijfspel({ woordenlijst, stickers = [], random, voortgang }) {
    let ronde = null;
    const stickerSet = maakStickerSet({ stickers, random, voortgang });

    const zoekSpoor = (nummer) => SPOREN.find((s) => s.spoor === nummer);

    // The highest open level of a spoor: level 1 of spoor 1 is open from the start.
    function hoogsteOpen(spoor) {
      const v = voortgang.lees();
      const hoogste = (v && v.hoogsteLevel && v.hoogsteLevel[spoor]) || 0;
      return spoor === SPOREN[0].spoor ? Math.max(hoogste, 1) : hoogste;
    }

    function zetOpen(spoor, level) {
      if (level <= hoogsteOpen(spoor)) return false;
      const v = voortgang.lees();
      v.hoogsteLevel = { ...v.hoogsteLevel, [spoor]: level };
      return true;
    }

    function sporenOverzicht() {
      return SPOREN.map((s) => ({
        spoor: s.spoor,
        voorbeeld: s.voorbeeld,
        levels: s.levels.map((_, i) => ({ level: i + 1, open: i + 1 <= hoogsteOpen(s.spoor) })),
      }));
    }

    // The woorden of a spoor's level: from its letterspel levels, each once, tricky or not.
    function woordenVoor(spoor, level) {
      const [van, tot] = spoor.levels[level - 1];
      const perWoord = new Map();
      for (const l of woordenlijst.levels) {
        if (l.level < van || l.level > tot) continue;
        for (const w of l.woorden) if (isLastig(w, spoor.invoer) === spoor.lastig) perWoord.set(w.woord, w);
      }
      return [...perWoord.values()];
    }

    // --- a ronde ---------------------------------------------------------------------------

    const reeks = () => (ronde.inHerhaalstapel ? ronde.herhaalstapel : ronde.woorden);
    const huidig = () => reeks()[ronde.index];
    const reeksOp = () => ronde.index >= reeks().length;
    const spoorVanRonde = () => zoekSpoor(ronde.spoor);

    // What she types, in the units of the spoor: klanken, or single letters.
    const doel = () => (spoorVanRonde().invoer === 'klanken' ? huidig().klanken : [...huidig().woord]);
    // The keys in rows; klinker says whether a key is a vowel (they are coloured apart, as in class).
    const toetsRijen = () => (spoorVanRonde().invoer === 'klanken'
      ? KLINKER_RIJEN.concat(MEDEKLINKER_RIJEN) : ABC_RIJEN)
      .map((rij) => rij.map((teken) => ({ teken, klinker: isKlinker(teken) })));
    const toetsen = () => toetsRijen().flat().map((t) => t.teken);
    const maxLengte = () => (spoorVanRonde().vakjes ? huidig().klanken.length : doel().length + EXTRA_ZONDER_VAKJES);

    function zetWoordKlaar() {
      ronde.invoer = [];
      ronde.pogingen = 0;
      ronde.verkeerd = [];
      ronde.beantwoord = null;
    }

    function startRonde(spoorNummer, level) {
      if (!voortgang.lees()) throw new Error('Kies eerst een speler');
      const spoor = zoekSpoor(spoorNummer);
      if (!spoor) throw new Error('Spoor ' + spoorNummer + ' bestaat niet');
      if (!(level >= 1 && level <= LEVELS_PER_SPOOR)) throw new Error('Spoor ' + spoorNummer + ' heeft geen level ' + level);
      if (level > hoogsteOpen(spoorNummer)) throw new Error('Spoor ' + spoorNummer + ' level ' + level + ' is nog op slot');
      ronde = {
        spoor: spoorNummer,
        level,
        woorden: schud(woordenVoor(spoor, level), random).slice(0, WOORDEN_PER_RONDE),
        herhaalstapel: [],
        fouten: [],
        inHerhaalstapel: false,
        index: 0,
        gehaald: false,
        nieuweLevels: [],
        sticker: null,
      };
      zetWoordKlaar();
    }

    function stopRonde() {
      ronde = null;
    }

    const kanTypen = () => Boolean(ronde) && !reeksOp() && !ronde.beantwoord;

    // A klank or letter from the spoor's keys goes at the end of the woord.
    function tik(teken) {
      if (!kanTypen() || !toetsen().includes(teken) || ronde.invoer.length >= maxLengte()) return;
      ronde.invoer.push(teken);
      ronde.verkeerd = [];
    }

    function wis() {
      if (!kanTypen()) return;
      ronde.invoer.pop();
      ronde.verkeerd = [];
    }

    const okMogelijk = () => kanTypen()
      && (spoorVanRonde().vakjes ? ronde.invoer.length === huidig().klanken.length : ronde.invoer.length > 0);

    // The places she typed that don't match the woord. With vakjes: vakje by vakje, against the
    // woord's klanken. Without: letter by letter, what a typed klank or letter covers must be the
    // woord's letters at that point (m + a + a is right as far as it goes).
    function verkeerdePlekken() {
      if (spoorVanRonde().vakjes) {
        return ronde.invoer.map((k, i) => (k === huidig().klanken[i] ? null : i)).filter((i) => i !== null);
      }
      const woord = huidig().woord;
      let plek = 0;
      return ronde.invoer.map((teken, i) => {
        const klopt = woord.startsWith(teken, plek);
        plek += teken.length;
        return klopt ? null : i;
      }).filter((i) => i !== null);
    }

    // Right when the letters are the woord's letters (m + a + a + n spells maan too). Wrong: the
    // places that don't match the woord, and whether it is too short; after the second miss the
    // woord is shown and it comes back once at the end.
    function drukOk() {
      if (!ronde || reeksOp()) return { uitkomst: 'geen-ronde' };
      if (ronde.beantwoord) return { uitkomst: ronde.beantwoord.goed ? 'goed' : 'fout' };
      if (!okMogelijk()) return { uitkomst: 'leeg' };
      if (ronde.invoer.join('') === huidig().woord) {
        ronde.beantwoord = { goed: true, woord: huidig().woord, tekens: doel().slice() };
        return { uitkomst: 'goed' };
      }
      ronde.pogingen++;
      if (ronde.pogingen < POGINGEN) {
        ronde.verkeerd = verkeerdePlekken();
        // Too short only means something without vakjes (with vakjes they are always all filled).
        const teKort = !spoorVanRonde().vakjes && ronde.invoer.join('').length < huidig().woord.length;
        return { uitkomst: 'nog-eens', verkeerd: ronde.verkeerd.slice(), teKort };
      }
      if (!ronde.inHerhaalstapel) ronde.fouten.push(huidig());
      ronde.beantwoord = { goed: false, woord: huidig().woord, tekens: doel().slice() };
      return { uitkomst: 'fout' };
    }

    // At most 1 fout passes. Level 1 opens level 2 and level 1 of the next spoor; levels 2 and 3
    // open the next level (as in the rekenspel).
    function verwerkGehaald() {
      ronde.gehaald = ronde.fouten.length <= MAX_FOUTEN_OM_DOOR_TE_GAAN;
      if (!ronde.gehaald) return;
      const kandidaten = [];
      if (ronde.level < LEVELS_PER_SPOOR) kandidaten.push({ spoor: ronde.spoor, level: ronde.level + 1 });
      const volgende = SPOREN[SPOREN.indexOf(spoorVanRonde()) + 1];
      if (ronde.level === 1 && volgende) kandidaten.push({ spoor: volgende.spoor, level: 1 });
      ronde.nieuweLevels = kandidaten.filter((k) => zetOpen(k.spoor, k.level));
    }

    function volgendWoord() {
      if (!ronde || reeksOp() || !ronde.beantwoord) return;
      ronde.index++;
      if (reeksOp() && !ronde.inHerhaalstapel && ronde.fouten.length > 0) {
        ronde.inHerhaalstapel = true;
        ronde.herhaalstapel = ronde.fouten.slice();
        ronde.index = 0;
      }
      if (reeksOp()) {
        verwerkGehaald();
        ronde.sticker = stickerSet.geef();
        voortgang.bewaar();
      } else {
        zetWoordKlaar();
      }
    }

    function toestand() {
      if (!ronde) return { fase: 'geen-ronde' };
      if (reeksOp()) {
        return {
          fase: 'klaar',
          spoor: ronde.spoor,
          level: ronde.level,
          fouten: ronde.fouten.length,
          gehaald: ronde.gehaald,
          sticker: ronde.sticker,
          nieuweLevels: ronde.nieuweLevels.map((l) => ({ ...l })),
          volgendLevel: ronde.nieuweLevels.find((l) => l.spoor === ronde.spoor) || null,
          nieuweSporen: ronde.nieuweLevels.filter((l) => l.spoor !== ronde.spoor)
            .map((l) => ({ spoor: l.spoor, voorbeeld: zoekSpoor(l.spoor).voorbeeld })),
        };
      }
      const w = huidig();
      return {
        fase: 'woord',
        spoor: ronde.spoor,
        level: ronde.level,
        invoerSoort: spoorVanRonde().invoer,
        inHerhaalstapel: ronde.inHerhaalstapel,
        positie: ronde.index + 1,
        aantal: reeks().length,
        woord: w.woord,
        klanken: w.klanken.slice(),
        plaatje: w.plaatje,
        vakjes: spoorVanRonde().vakjes ? w.klanken.length : null,
        invoer: ronde.invoer.slice(),
        toetsRijen: toetsRijen(),
        verkeerd: ronde.verkeerd.slice(),
        okMogelijk: okMogelijk(),
        kanTypen: kanTypen() && ronde.invoer.length < maxLengte(),
        beantwoord: ronde.beantwoord && { ...ronde.beantwoord },
      };
    }

    return { sporenOverzicht, stickerboek: stickerSet.stickerboek, startRonde, stopRonde, tik, wis, drukOk, volgendWoord, toestand };
  }

  return { maakSchrijfspel, WOORDEN_PER_RONDE, LEVELS_PER_SPOOR };
});
