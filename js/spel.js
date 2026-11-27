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

    function huidigWoord() {
      return ronde.woorden[ronde.index];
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
        tegels: [],
        vakjes: [],
      };
      zetWoordKlaar();
    }

    function plaatsTegel(tegelId) {
      if (ronde.woordGoed || ronde.vakjes.includes(tegelId)) return;
      const leeg = ronde.vakjes.indexOf(null);
      if (leeg === -1) return;
      ronde.vakjes[leeg] = tegelId;
    }

    function haalTegelTerug(tegelId) {
      if (ronde.woordGoed) return;
      const vakje = ronde.vakjes.indexOf(tegelId);
      if (vakje !== -1) ronde.vakjes[vakje] = null;
    }

    function drukOk() {
      if (ronde.woordGoed) return { uitkomst: 'goed' };
      if (!allesVol()) return { uitkomst: 'niet-vol' };
      const woord = huidigWoord();
      const goed = ronde.vakjes.every((id, i) => klankVan(id) === woord.klanken[i]);
      if (goed) ronde.woordGoed = true;
      return { uitkomst: goed ? 'goed' : 'fout' };
    }

    function volgendWoord() {
      if (!ronde.woordGoed) return;
      ronde.index++;
      if (ronde.index < ronde.woorden.length) zetWoordKlaar();
    }

    function toestand() {
      if (!ronde) return { fase: 'geen-ronde' };
      if (ronde.index >= ronde.woorden.length) return { fase: 'klaar', level: ronde.level };
      const woord = huidigWoord();
      return {
        fase: 'woord',
        level: ronde.level,
        positie: ronde.index + 1,
        aantalWoorden: ronde.woorden.length,
        okMogelijk: !ronde.woordGoed && allesVol(),
        woordGoed: ronde.woordGoed,
        woord: { tekst: woord.woord, klanken: woord.klanken.slice(), plaatje: woord.plaatje },
        tegels: ronde.tegels.map((t) => ({ id: t.id, klank: t.klank, geplaatst: ronde.vakjes.includes(t.id) })),
        vakjes: ronde.vakjes.map((id) => (id === null ? null : { tegelId: id, klank: klankVan(id) })),
      };
    }

    return { startRonde, plaatsTegel, haalTegelTerug, drukOk, volgendWoord, toestand };
  }

  return { maakSpel, WOORDEN_PER_RONDE };
});
