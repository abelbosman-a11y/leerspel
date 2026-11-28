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

  function schud(lijst, random) {
    const uit = lijst.slice();
    for (let i = uit.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [uit[i], uit[j]] = [uit[j], uit[i]];
    }
    return uit;
  }

  // How each soort som is made, from its rule in the sporen data. Never an answer below 0.
  const SOMMEN_MAKERS = {
    plus(spoor) {
      const sommen = [];
      for (let a = 1; a < spoor.tot; a++) {
        for (let b = 1; a + b <= spoor.tot; b++) sommen.push({ a, teken: '+', b, antwoord: a + b });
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
  function maakRekenspel({ sporen, random, klok }) {
    let ronde = null;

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
      const spoor = zoekSpoor(spoorNummer);
      if (!spoor) throw new Error('Spoor ' + spoorNummer + ' bestaat niet');
      const tijden = tijdenVoor(spoor, level);
      if (!tijden) throw new Error('Spoor ' + spoorNummer + ' heeft geen level ' + level);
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
      if (!reeksOp()) zetSomKlaar();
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
        };
      }
      return {
        fase: 'som',
        spoor: ronde.spoor,
        level: ronde.level,
        inHerhaalstapel: ronde.inHerhaalstapel,
        positie: ronde.index + 1,
        aantal: reeks().length,
        som: { ...huidigeSom() },
        invoer: ronde.invoer,
        kanTypen: kanTypen(),
        okMogelijk: kanTypen() && ronde.invoer !== '',
        beantwoord: ronde.beantwoord && { ...ronde.beantwoord },
      };
    }

    return { startRonde, stopRonde, typCijfer, wisCijfer, drukOk, volgendeSom, toestand };
  }

  return { maakRekenspel, SOMMEN_PER_RONDE };
});
