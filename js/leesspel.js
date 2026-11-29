// Leesspel: all rules of the leesspel (finding the foutje in a verhaaltje). No screen or browser code.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Leerspel = Object.assign(root.Leerspel || {}, api);
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const VERHAALTJES_PER_RONDE = 5;
  const POGINGEN = 2; // tries per verhaaltje before the foutje is shown
  const MAX_FOUTEN_OM_DOOR_TE_GAAN = 1;
  const LEESTEKENS = /[.,!?:;]+$/;

  function schud(lijst, random) {
    const uit = lijst.slice();
    for (let i = uit.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [uit[i], uit[j]] = [uit[j], uit[i]];
    }
    return uit;
  }

  const woordenVan = (zin) => zin.split(' ');

  // The right word with the punctuation of the foutje it replaces (`kas.` becomes `kat.`).
  function goedMetLeesteken(verhaaltje) {
    const { zin, woord, goed } = verhaaltje.foutje;
    const fout = woordenVan(verhaaltje.zinnen[zin])[woord];
    return goed + (fout.match(LEESTEKENS) || [''])[0];
  }

  // (A verhaaltje without a foutje has none to find: "alles klopt" is its answer.)
  const isFoutje = (verhaaltje, zin, woord) => Boolean(verhaaltje.foutje)
    && verhaaltje.foutje.zin === zin && verhaaltje.foutje.woord === woord;

  // `verhaaltjes`: the verhaaltjes data (per level its verhaaltjes; a verhaaltje is its sentences
  // and its foutje: sentence and word number, from 0, the right word without punctuation, and the
  // klanken of both words for the data checks).
  // `voortgang`: the chosen speler's leesspel progress from the spel module (docs/adr/0002):
  // `lees()` gives it (null without a speler) and `bewaar()` saves it.
  // Progress: { hoogsteLevel, stickers: [...], gezien: { <verhaaltje id>: when last read (ms) } }.
  // `stickers`: the leesspel's own sticker set. `klok`: the time in ms, injected for tests.
  function maakLeesspel({ verhaaltjes, stickers = [], random, voortgang, klok = () => Date.now() }) {
    let ronde = null;

    const zoekLevel = (nummer) => verhaaltjes.levels.find((l) => l.level === nummer);

    function hoogsteOpen() {
      const v = voortgang.lees();
      return Math.max((v && v.hoogsteLevel) || 0, verhaaltjes.levels[0].level);
    }

    // Every level, open or not.
    function levels() {
      return verhaaltjes.levels.map((l) => ({ level: l.level, open: l.level <= hoogsteOpen() }));
    }

    // --- stickers: one for every finished ronde, new ones first ---------------------

    function verzameld() {
      const v = voortgang.lees();
      return (v && v.stickers) || [];
    }

    function geefSticker() {
      if (stickers.length === 0) return null;
      const nieuw = stickers.filter((s) => !verzameld().includes(s));
      const keuze = nieuw.length > 0 ? nieuw : stickers;
      const sticker = keuze[Math.floor(random() * keuze.length)];
      voortgang.lees().stickers = verzameld().concat(sticker);
      return sticker;
    }

    function stickerboek() {
      return stickers.map((sticker) => ({ sticker, aantal: verzameld().filter((s) => s === sticker).length }));
    }

    // --- which verhaaltjes: the ones she hasn't read first ------------------------------
    // A verhaaltje she remembers is one she doesn't read any more (she knows where the foutje
    // is), so new ones come first; once all are read, the ones read longest ago come back.

    // When she last read each verhaaltje (ms, by id); empty for a speler who never played.
    function leesMomenten() {
      const v = voortgang.lees();
      return (v && v.gezien) || {};
    }

    function markeerGelezen(verhaaltje) {
      const v = voortgang.lees();
      v.gezien = { ...v.gezien, [verhaaltje.id]: klok() };
    }

    function kiesVerhaaltjes(level) {
      const momenten = leesMomenten();
      const nieuw = level.verhaaltjes.filter((v) => !(v.id in momenten));
      const gelezen = level.verhaaltjes.filter((v) => v.id in momenten);
      // Shuffled first, so verhaaltjes with the same moment don't always come in the same order.
      const oudsteEerst = schud(gelezen, random).sort((a, b) => momenten[a.id] - momenten[b.id]);
      return schud(nieuw, random).concat(oudsteEerst).slice(0, VERHAALTJES_PER_RONDE);
    }

    // --- a ronde ---------------------------------------------------------------------

    function reeks() {
      return ronde.inHerhaalstapel ? ronde.herhaalstapel : ronde.verhaaltjes;
    }

    const huidig = () => reeks()[ronde.index];
    const reeksOp = () => ronde.index >= reeks().length;

    function zetVerhaaltjeKlaar() {
      ronde.markering = null;
      ronde.pogingen = 0;
      ronde.beantwoord = null;
    }

    function startRonde(nummer) {
      if (!voortgang.lees()) throw new Error('Kies eerst een speler');
      const level = zoekLevel(nummer);
      if (!level) throw new Error('Level ' + nummer + ' bestaat niet');
      if (nummer > hoogsteOpen()) throw new Error('Level ' + nummer + ' is nog op slot');
      ronde = {
        level: nummer,
        verhaaltjes: kiesVerhaaltjes(level),
        herhaalstapel: [],
        fouten: [],
        inHerhaalstapel: false,
        index: 0,
        gehaald: false,
        nieuwLevel: null,
        sticker: null,
      };
      zetVerhaaltjeKlaar();
    }

    // What she read before stopping still counts as read, so it is saved now.
    function stopRonde() {
      if (ronde && voortgang.lees()) voortgang.bewaar();
      ronde = null;
    }

    const kanTikken = () => Boolean(ronde) && !reeksOp() && !ronde.beantwoord;

    // "Alles klopt" is offered for every verhaaltje of a level that has verhaaltjes without a
    // foutje, so the button itself never gives the answer away. The mark is either this or a word.
    const ALLES_KLOPT = { allesKlopt: true };
    const isWoordMarkering = (m, zin, woord) => Boolean(m) && m !== ALLES_KLOPT && m.zin === zin && m.woord === woord;
    const heeftAllesKlopt = () => zoekLevel(ronde.level).verhaaltjes.some((v) => !v.foutje);

    // Marks "alles klopt" instead of a word; tapping it again removes the mark.
    function tikAllesKlopt() {
      if (!kanTikken() || !heeftAllesKlopt()) return;
      ronde.markering = ronde.markering === ALLES_KLOPT ? null : ALLES_KLOPT;
    }

    // Marks a word; tapping another word moves the mark, the same word again removes it.
    function tikWoord(zin, woord) {
      if (!kanTikken()) return;
      const zinnen = huidig().zinnen;
      if (!zinnen[zin] || woord < 0 || woord >= woordenVan(zinnen[zin]).length) return;
      ronde.markering = isWoordMarkering(ronde.markering, zin, woord) ? null : { zin, woord };
    }

    function beantwoord(goed) {
      ronde.beantwoord = huidig().foutje ? { goed } : { goed, geenFoutje: true };
      markeerGelezen(huidig());
    }

    // Checks the marked word. Right: 'goed'. A right word marked: 'nog-eens' (with where), and the
    // mark is gone; after the second miss: 'fout', and the verhaaltje comes back once at the end.
    function drukOk() {
      if (!ronde || reeksOp()) return { uitkomst: 'geen-ronde' };
      if (ronde.beantwoord) return { uitkomst: ronde.beantwoord.goed ? 'goed' : 'fout' };
      const m = ronde.markering;
      if (!m) return { uitkomst: 'leeg' };
      const goed = m === ALLES_KLOPT ? !huidig().foutje : isFoutje(huidig(), m.zin, m.woord);
      if (goed) {
        beantwoord(true);
        return { uitkomst: 'goed' };
      }
      ronde.pogingen++;
      ronde.markering = null;
      if (ronde.pogingen < POGINGEN) {
        if (m === ALLES_KLOPT) return { uitkomst: 'nog-eens', allesKlopt: true };
        return { uitkomst: 'nog-eens', zin: m.zin, woord: m.woord };
      }
      if (!ronde.inHerhaalstapel) ronde.fouten.push(huidig());
      beantwoord(false);
      return { uitkomst: 'fout' };
    }

    // At most 1 fout passes the level and opens the next one (if there is one and it was closed).
    function verwerkGehaald() {
      ronde.gehaald = ronde.fouten.length <= MAX_FOUTEN_OM_DOOR_TE_GAAN;
      const volgende = verhaaltjes.levels[verhaaltjes.levels.indexOf(zoekLevel(ronde.level)) + 1];
      if (ronde.gehaald && volgende && volgende.level > hoogsteOpen()) {
        voortgang.lees().hoogsteLevel = volgende.level;
        ronde.nieuwLevel = volgende.level;
      }
    }

    function volgendVerhaaltje() {
      if (!ronde || reeksOp() || !ronde.beantwoord) return;
      ronde.index++;
      if (reeksOp() && !ronde.inHerhaalstapel && ronde.fouten.length > 0) {
        ronde.inHerhaalstapel = true;
        ronde.herhaalstapel = ronde.fouten.slice();
        ronde.index = 0;
      }
      if (reeksOp()) {
        verwerkGehaald();
        ronde.sticker = geefSticker();
        voortgang.bewaar();
      } else {
        zetVerhaaltjeKlaar();
      }
    }

    // The verhaaltje as sentences of words. Once answered, the foutje says whether it was found
    // and what the right word is (with the punctuation of the word on screen).
    function woordenVanVerhaaltje() {
      const v = huidig();
      return v.zinnen.map((zin, z) => woordenVan(zin).map((tekst, w) => {
        const woord = { tekst, gemarkeerd: isWoordMarkering(ronde.markering, z, w), foutje: null };
        if (ronde.beantwoord && isFoutje(v, z, w)) woord.foutje = { gevonden: ronde.beantwoord.goed, goed: goedMetLeesteken(v) };
        return woord;
      }));
    }

    function toestand() {
      if (!ronde) return { fase: 'geen-ronde' };
      if (reeksOp()) {
        return {
          fase: 'klaar',
          level: ronde.level,
          fouten: ronde.fouten.length,
          gehaald: ronde.gehaald,
          nieuwLevel: ronde.nieuwLevel,
          sticker: ronde.sticker,
        };
      }
      return {
        fase: 'verhaaltje',
        level: ronde.level,
        inHerhaalstapel: ronde.inHerhaalstapel,
        positie: ronde.index + 1,
        aantal: reeks().length,
        zinnen: woordenVanVerhaaltje(),
        okMogelijk: kanTikken() && ronde.markering !== null,
        allesKloptKnop: heeftAllesKlopt(),
        allesKloptGemarkeerd: ronde.markering === ALLES_KLOPT,
        beantwoord: ronde.beantwoord && { ...ronde.beantwoord },
      };
    }

    return { levels, stickerboek, startRonde, stopRonde, tikWoord, tikAllesKlopt, drukOk, volgendVerhaaltje, toestand };
  }

  return { maakLeesspel, VERHAALTJES_PER_RONDE };
});
