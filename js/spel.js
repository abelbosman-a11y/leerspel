// Spel: all rules and state of a speler's game. No screen or browser code.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Leerspel = Object.assign(root.Leerspel || {}, api);
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const WOORDEN_PER_RONDE = 8;

  function schud(lijst, random) {
    const uit = lijst.slice();
    for (let i = uit.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [uit[i], uit[j]] = [uit[j], uit[i]];
    }
    return uit;
  }

  function maakSpel({ woordenlijst, opslag, random }) {
    let ronde = null;

    function zoekLevel(nummer) {
      const level = woordenlijst.levels.find((l) => l.level === nummer);
      if (!level) throw new Error('Onbekend level: ' + nummer);
      return level;
    }

    // The woorden being played now: the ronde's own woorden, then the herhaalstapel.
    function reeks() {
      return ronde.inHerhaalstapel ? ronde.herhaalstapel : ronde.woorden;
    }

    function huidigWoord() {
      return reeks()[ronde.index];
    }

    function reeksOp() {
      return ronde.index >= reeks().length;
    }

    // Tegel ids are stable labels, not positions: look tegels up by id.
    function klankVan(tegelId) {
      return ronde.tegels.find((t) => t.id === tegelId).klank;
    }

    function zetWoordKlaar() {
      const woord = huidigWoord();
      const kanAnders = new Set(woord.klanken).size > 1;
      let volgorde;
      do {
        volgorde = schud(woord.klanken, random);
      } while (kanAnders && volgorde.every((k, i) => k === woord.klanken[i]));
      ronde.tegels = volgorde.map((klank, i) => ({ id: i, klank }));
      ronde.vakjes = woord.klanken.map(() => null);
      ronde.woordGoed = false;
      ronde.voorgedaan = false;
      ronde.mislukteOks = 0;
    }

    // A woord is af (done) when it was spelled right, or shown after the second wrong try.
    function woordAf() {
      return ronde.woordGoed || ronde.voorgedaan;
    }

    // Put the tegels in the vakjes in the right order, to show the correct woord.
    function doeVoor() {
      const vrij = ronde.tegels.slice();
      ronde.vakjes = huidigWoord().klanken.map((klank) => {
        const tegel = vrij.splice(vrij.findIndex((t) => t.klank === klank), 1)[0];
        return tegel.id;
      });
      ronde.voorgedaan = true;
    }

    function allesVol() {
      return ronde.vakjes.every((id) => id !== null);
    }

    function startRonde(levelNummer) {
      const level = zoekLevel(levelNummer);
      ronde = {
        level: levelNummer,
        woorden: schud(level.woorden, random).slice(0, WOORDEN_PER_RONDE),
        index: 0,
        inHerhaalstapel: false,
        herhaalstapel: [],
        fouten: [],
        tegels: [],
        vakjes: [],
      };
      zetWoordKlaar();
    }

    function plaatsTegel(tegelId) {
      if (woordAf() || ronde.vakjes.includes(tegelId)) return;
      const leeg = ronde.vakjes.indexOf(null);
      if (leeg === -1) return;
      ronde.vakjes[leeg] = tegelId;
    }

    function haalTegelTerug(tegelId) {
      if (woordAf()) return;
      const vakje = ronde.vakjes.indexOf(tegelId);
      if (vakje !== -1) ronde.vakjes[vakje] = null;
    }

    function drukOk() {
      if (ronde.woordGoed) return { uitkomst: 'goed' };
      if (ronde.voorgedaan) return { uitkomst: 'voorgedaan' };
      if (!allesVol()) return { uitkomst: 'niet-vol' };
      // Compare klanken, not tegels: two tegels with the same klank are interchangeable.
      const woord = huidigWoord();
      const verkeerdeVakjes = [];
      ronde.vakjes.forEach((id, i) => {
        if (klankVan(id) !== woord.klanken[i]) verkeerdeVakjes.push(i);
      });
      if (verkeerdeVakjes.length === 0) {
        ronde.woordGoed = true;
        return { uitkomst: 'goed' };
      }
      ronde.mislukteOks++;
      if (ronde.mislukteOks === 1) {
        // Only first attempts in the ronde's own woorden count; the herhaalstapel is practice.
        if (!ronde.inHerhaalstapel) ronde.fouten.push(woord);
        for (const i of verkeerdeVakjes) ronde.vakjes[i] = null;
        return { uitkomst: 'opnieuw', verkeerdeVakjes };
      }
      doeVoor();
      return { uitkomst: 'voorgedaan', verkeerdeVakjes };
    }

    function volgendWoord() {
      if (!woordAf()) return;
      ronde.index++;
      if (reeksOp() && !ronde.inHerhaalstapel && ronde.fouten.length > 0) {
        // The herhaalstapel: this ronde's fouten, played exactly once.
        ronde.inHerhaalstapel = true;
        ronde.herhaalstapel = ronde.fouten.slice();
        ronde.index = 0;
      }
      if (!reeksOp()) zetWoordKlaar();
    }

    function toestand() {
      if (!ronde) return { fase: 'geen-ronde' };
      if (reeksOp()) {
        return { fase: 'klaar', level: ronde.level, fouten: ronde.fouten.map((w) => w.woord) };
      }
      const woord = huidigWoord();
      return {
        fase: 'woord',
        level: ronde.level,
        inHerhaalstapel: ronde.inHerhaalstapel,
        positie: ronde.index + 1,
        aantalWoorden: reeks().length,
        okMogelijk: !woordAf() && allesVol(),
        woordGoed: ronde.woordGoed,
        voorgedaan: ronde.voorgedaan,
        woord: { tekst: woord.woord, klanken: woord.klanken.slice(), plaatje: woord.plaatje },
        tegels: ronde.tegels.map((t) => ({ id: t.id, klank: t.klank, geplaatst: ronde.vakjes.includes(t.id) })),
        vakjes: ronde.vakjes.map((id) => (id === null ? null : { tegelId: id, klank: klankVan(id) })),
      };
    }

    return { startRonde, plaatsTegel, haalTegelTerug, drukOk, volgendWoord, toestand };
  }

  return { maakSpel, WOORDEN_PER_RONDE };
});
