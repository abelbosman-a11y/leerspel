// Rekenspel: all rules of the rekenspel (sommen, typing an answer, sterren). No screen or browser code.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Leerspel = Object.assign(root.Leerspel || {}, api);
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SOMMEN_PER_RONDE = 8;
  const MAX_CIJFERS = 3;
  const STERREN_PER_SOM = 3;
  const LEVELS_PER_SPOOR = 4;
  const STERREN_OM_DOOR_TE_GAAN = 20; // of the 24 from the first answers of the 8 sommen

  function schud(lijst, random) {
    const uit = lijst.slice();
    for (let i = uit.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [uit[i], uit[j]] = [uit[j], uit[i]];
    }
    return uit;
  }

  // A som: its `regel` to show (numbers, tekens, '=' and a '?' where the answer goes) and the answer.
  function som(regel, antwoord) {
    return { regel: regel.map(String), antwoord };
  }

  // A som of two numbers, a teken b = ?.
  function tweeGetallen(a, teken, b, antwoord) {
    return som([a, teken, b, '=', '?'], antwoord);
  }

  // How each soort som is made, from its rule in the sporen data. Never an answer below 0.
  const SOMMEN_MAKERS = {
    plus(spoor) {
      const sommen = [];
      for (let a = 1; a < spoor.tot; a++) {
        for (let b = 1; a + b <= spoor.tot; b++) sommen.push(tweeGetallen(a, '+', b, a + b));
      }
      return sommen;
    },
    min(spoor) {
      const sommen = [];
      for (let a = 2; a <= spoor.tot; a++) {
        for (let b = 1; b < a; b++) sommen.push(tweeGetallen(a, '−', b, a - b));
      }
      return sommen;
    },
    // A teen and a single digit, staying within the same ten: 13 + 4, 18 − 5.
    'binnen-tiental'() {
      const sommen = [];
      for (let a = 11; a <= 19; a++) {
        const eenheden = a % 10;
        for (let b = 1; eenheden + b <= 9; b++) sommen.push(tweeGetallen(a, '+', b, a + b));
        for (let b = 1; b <= eenheden; b++) sommen.push(tweeGetallen(a, '−', b, a - b));
      }
      return sommen;
    },
    // Across ten: 8 + 5, 14 − 6.
    'over-tiental'() {
      const sommen = [];
      for (let a = 2; a <= 9; a++) {
        for (let b = 2; b <= 9; b++) if (a + b > 10) sommen.push(tweeGetallen(a, '+', b, a + b));
      }
      for (let a = 11; a <= 18; a++) {
        for (let b = 2; b <= 9; b++) if (a - b < 10) sommen.push(tweeGetallen(a, '−', b, a - b));
      }
      return sommen;
    },
    // The tables in `spoor.tafels`: 1 × 5 up to 10 × 5.
    keer(spoor) {
      const sommen = [];
      for (const b of spoor.tafels) {
        for (let a = 1; a <= 10; a++) sommen.push(tweeGetallen(a, '×', b, a * b));
      }
      return sommen;
    },
    // A gap to fill in, up to `spoor.tot`: 4 + ? = 9, 9 − ? = 4.
    gat(spoor) {
      const sommen = [];
      for (let a = 1; a < spoor.tot; a++) {
        for (let x = 1; a + x <= spoor.tot; x++) sommen.push(som([a, '+', '?', '=', a + x], x));
      }
      for (let a = 2; a <= spoor.tot; a++) {
        for (let x = 1; x < a; x++) sommen.push(som([a, '−', '?', '=', a - x], x));
      }
      return sommen;
    },
    // Three single digits added up, at most `spoor.tot`: 3 + 2 + 4.
    drie(spoor) {
      const sommen = [];
      for (let a = 1; a <= 9; a++) {
        for (let b = 1; b <= 9; b++) {
          for (let c = 1; c <= 9 && a + b + c <= spoor.tot; c++) {
            sommen.push(som([a, '+', b, '+', c, '=', '?'], a + b + c));
          }
        }
      }
      return sommen;
    },
    // Whole tens up to 100: 30 + 40, 70 − 20 (the answer at least 10).
    tientallen() {
      const sommen = [];
      for (let a = 10; a <= 90; a += 10) {
        for (let b = 10; a + b <= 100; b += 10) sommen.push(tweeGetallen(a, '+', b, a + b));
      }
      for (let a = 20; a <= 100; a += 10) {
        for (let b = 10; b <= a - 10; b += 10) sommen.push(tweeGetallen(a, '−', b, a - b));
      }
      return sommen;
    },
    // Dividing by the tables in `spoor.tafels`, always without remainder: 10 : 2.
    delen(spoor) {
      const sommen = [];
      for (const b of spoor.tafels) {
        for (let antwoord = 1; antwoord <= 10; antwoord++) sommen.push(tweeGetallen(antwoord * b, ':', b, antwoord));
      }
      return sommen;
    },
  };

  // Every som a spoor can ask.
  function alleSommen(spoor) {
    const maker = SOMMEN_MAKERS[spoor.soort];
    if (!maker) throw new Error('Onbekende soort som: ' + spoor.soort);
    return maker(spoor);
  }

  // `sporen`: the sporen data (time limits per level, and each spoor's rule).
  // `klok`: the time in milliseconds, injected so tests can control how fast a speler answers.
  // `voortgang`: the chosen speler's rekenspel progress. `lees()` gives it (an object this module
  // fills in, or null without a speler) and `bewaar()` saves it. The spel module owns the saved
  // record of all spelers, so both spellen save into the same record without overwriting each other.
  // Progress: { hoogsteLevel: { <spoor>: <highest open level> }, stickers: [...] }.
  // `stickers`: the rekenspel's own sticker set, one of which every finished ronde earns.
  function maakRekenspel({ sporen, stickers = [], random, klok, voortgang }) {
    let ronde = null;

    // The highest open level of a spoor: level 1 of spoor 1 is open from the start.
    function hoogsteOpen(spoorNummer) {
      const v = voortgang.lees();
      const hoogste = (v && v.hoogsteLevel && v.hoogsteLevel[spoorNummer]) || 0;
      return spoorNummer === sporen.sporen[0].spoor ? Math.max(hoogste, 1) : hoogste;
    }

    // Opens a level (never closes one). Returns whether it was newly opened.
    function zetOpen(spoorNummer, level) {
      if (level <= hoogsteOpen(spoorNummer)) return false;
      const v = voortgang.lees();
      v.hoogsteLevel = v.hoogsteLevel || {};
      v.hoogsteLevel[spoorNummer] = level;
      return true;
    }

    // --- stickers: one for every finished ronde, passed or not; new ones first ---

    function verzameld() {
      const v = voortgang.lees();
      return (v && v.stickers) || [];
    }

    function geefSticker() {
      if (stickers.length === 0) return null;
      const nieuw = stickers.filter((s) => !verzameld().includes(s));
      const keuze = nieuw.length > 0 ? nieuw : stickers;
      const sticker = keuze[Math.floor(random() * keuze.length)];
      const v = voortgang.lees();
      v.stickers = verzameld().concat(sticker);
      voortgang.bewaar();
      return sticker;
    }

    // The chosen speler's rekenspel stickerboek: every sticker with how often they have it.
    function stickerboek() {
      return stickers.map((sticker) => ({ sticker, aantal: verzameld().filter((s) => s === sticker).length }));
    }

    // All sporen in order, each with its example som and its levels, open or not.
    function sporenOverzicht() {
      return sporen.sporen.map((s) => {
        const hoogste = hoogsteOpen(s.spoor);
        const levels = [];
        for (let level = 1; level <= LEVELS_PER_SPOOR; level++) levels.push({ level, open: level <= hoogste });
        return { spoor: s.spoor, voorbeeld: s.voorbeeld, levels };
      });
    }

    // At the end of a ronde: with enough sterren the level is passed. Level 1 opens level 2 and the
    // next spoor; levels 2 and 3 open the next level. Returns the newly opened levels.
    function verwerkGehaald() {
      ronde.gehaald = ronde.sterren >= STERREN_OM_DOOR_TE_GAAN;
      if (!ronde.gehaald) return;
      const kandidaten = [];
      if (ronde.level < LEVELS_PER_SPOOR) kandidaten.push({ spoor: ronde.spoor, level: ronde.level + 1 });
      const volgende = sporen.sporen[sporen.sporen.indexOf(zoekSpoor(ronde.spoor)) + 1];
      if (ronde.level === 1 && volgende) kandidaten.push({ spoor: volgende.spoor, level: 1 });
      ronde.nieuweLevels = kandidaten.filter((k) => zetOpen(k.spoor, k.level));
      if (ronde.nieuweLevels.length > 0) voortgang.bewaar();
    }

    function zoekSpoor(nummer) {
      return sporen.sporen.find((s) => s.spoor === nummer);
    }

    // The time limits (in seconds) for 3 and 2 sterren: the spoor's own, or the default per level.
    function tijdenVoor(spoor, level) {
      return (spoor.tijden || sporen.tijden)[level - 1];
    }

    function reeks() {
      return ronde.inHerhaalstapel ? ronde.herhaalstapel : ronde.sommen;
    }

    function huidigeSom() {
      return reeks()[ronde.index];
    }

    function reeksOp() {
      return ronde.index >= reeks().length;
    }

    function zetSomKlaar() {
      ronde.invoer = '';
      ronde.beantwoord = null;
      ronde.getoondOp = klok();
    }

    function startRonde(spoorNummer, level) {
      if (!voortgang.lees()) throw new Error('Kies eerst een speler');
      const spoor = zoekSpoor(spoorNummer);
      if (!spoor) throw new Error('Spoor ' + spoorNummer + ' bestaat niet');
      const tijden = tijdenVoor(spoor, level);
      if (!tijden) throw new Error('Spoor ' + spoorNummer + ' heeft geen level ' + level);
      if (level > hoogsteOpen(spoorNummer)) throw new Error('Spoor ' + spoorNummer + ' level ' + level + ' is nog op slot');
      ronde = {
        spoor: spoorNummer,
        level,
        tijden,
        sommen: schud(alleSommen(spoor), random).slice(0, SOMMEN_PER_RONDE),
        herhaalstapel: [],
        fouten: [],
        inHerhaalstapel: false,
        index: 0,
        sterren: 0,
        gehaald: false,
        nieuweLevels: [],
        sticker: null,
      };
      zetSomKlaar();
    }

    function stopRonde() {
      ronde = null;
    }

    function kanTypen() {
      return Boolean(ronde) && !reeksOp() && !ronde.beantwoord;
    }

    function typCijfer(cijfer) {
      if (!kanTypen() || ronde.invoer.length >= MAX_CIJFERS) return;
      ronde.invoer = ronde.invoer === '0' ? String(cijfer) : ronde.invoer + cijfer;
    }

    function wisCijfer() {
      if (!kanTypen()) return;
      ronde.invoer = ronde.invoer.slice(0, -1);
    }

    function sterrenVoor(seconden) {
      if (seconden <= ronde.tijden.drieSterren) return STERREN_PER_SOM;
      if (seconden <= ronde.tijden.tweeSterren) return STERREN_PER_SOM - 1;
      return 1;
    }

    // Right: sterren by how fast (only in the ronde's own 8 sommen). Wrong: none, and the right
    // answer is shown; the som comes back once after the 8.
    function drukOk() {
      if (!ronde || reeksOp()) return { uitkomst: 'geen-ronde' };
      const som = huidigeSom();
      if (ronde.beantwoord) {
        return ronde.beantwoord.goed
          ? { uitkomst: 'goed', sterren: ronde.beantwoord.sterren }
          : { uitkomst: 'fout', antwoord: som.antwoord };
      }
      if (ronde.invoer === '') return { uitkomst: 'leeg' };
      if (Number(ronde.invoer) === som.antwoord) {
        const sterren = ronde.inHerhaalstapel ? 0 : sterrenVoor((klok() - ronde.getoondOp) / 1000);
        ronde.sterren += sterren;
        ronde.beantwoord = { goed: true, sterren, antwoord: som.antwoord };
        return { uitkomst: 'goed', sterren };
      }
      if (!ronde.inHerhaalstapel) ronde.fouten.push(som);
      ronde.beantwoord = { goed: false, sterren: 0, antwoord: som.antwoord };
      return { uitkomst: 'fout', antwoord: som.antwoord };
    }

    function volgendeSom() {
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
      } else {
        zetSomKlaar();
      }
    }

    function toestand() {
      if (!ronde) return { fase: 'geen-ronde' };
      if (reeksOp()) {
        return {
          fase: 'klaar',
          spoor: ronde.spoor,
          level: ronde.level,
          sterren: ronde.sterren,
          maxSterren: ronde.sommen.length * STERREN_PER_SOM,
          gehaald: ronde.gehaald,
          sticker: ronde.sticker,
          nieuweLevels: ronde.nieuweLevels.map((l) => ({ ...l })),
          // For the end screen: the next level of this spoor if it just opened, and new sporen.
          volgendLevel: ronde.nieuweLevels.find((l) => l.spoor === ronde.spoor) || null,
          nieuweSporen: ronde.nieuweLevels.filter((l) => l.spoor !== ronde.spoor)
            .map((l) => ({ spoor: l.spoor, voorbeeld: zoekSpoor(l.spoor).voorbeeld })),
        };
      }
      return {
        fase: 'som',
        spoor: ronde.spoor,
        level: ronde.level,
        inHerhaalstapel: ronde.inHerhaalstapel,
        positie: ronde.index + 1,
        aantal: reeks().length,
        som: { regel: huidigeSom().regel.slice(), antwoord: huidigeSom().antwoord },
        invoer: ronde.invoer,
        kanTypen: kanTypen(),
        okMogelijk: kanTypen() && ronde.invoer !== '',
        beantwoord: ronde.beantwoord && { ...ronde.beantwoord },
      };
    }

    return { sporenOverzicht, stickerboek, startRonde, stopRonde, typCijfer, wisCijfer, drukOk, volgendeSom, toestand };
  }

  return { maakRekenspel, SOMMEN_PER_RONDE, LEVELS_PER_SPOOR };
});
