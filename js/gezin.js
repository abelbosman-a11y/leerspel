// Gezin: sharing progress between the devices of a gezin. No screen or browser code.
// See docs/adr/0003: progress only grows, so two records are merged by taking the most of each,
// except for deleted spelers and spellen that were started over, which win over growth.
// Needs the spel module (js/spel.js, loaded first), which owns the saved record (docs/adr/0002).
(function (root, factory) {
  const spel = typeof module === 'object' && module.exports ? require('./spel.js') : root.Leerspel;
  const api = factory(spel);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Leerspel = Object.assign(root.Leerspel || {}, api);
})(typeof self !== 'undefined' ? self : this, function (spel) {
  'use strict';

  const { OPSLAG_VERSIE, SPELLEN } = spel;

  const kopie = (x) => JSON.parse(JSON.stringify(x));

  // On first linking, the same child on two devices: same dier, and the same name apart from
  // capitals (a parent may have typed "sam" on one device and "Sam" on the other).
  const zelfdeKind = (a, b) => a.dier === b.dier && a.naam.toLowerCase() === b.naam.toLowerCase();

  // Per sticker the highest count of both lists: `a` as it is, plus the copies only `b` has more of.
  // (Two devices that each earned a sticker offline at the same time keep only one: accepted.)
  function voegStickersSamen(a = [], b = []) {
    const samen = a.slice();
    for (const sticker of new Set(b)) {
      const meerInB = b.filter((s) => s === sticker).length - a.filter((s) => s === sticker).length;
      for (let i = 0; i < meerInB; i++) samen.push(sticker);
    }
    return samen;
  }

  // Of two different choices that tie, always the same one, whichever side is `a`, so merging
  // in either order agrees.
  function vasteKeuze(a, b) {
    return JSON.stringify(a) >= JSON.stringify(b) ? a : b;
  }

  // Levels and stickers only grow, so the most of both is kept, and "last level passed" stays
  // once either side has it. Oefenwoorden do shrink when learned, so they are not combined: they
  // come from the side whose last ronde finished latest, which has the newest picture of them.
  function voegLetterspelSamen(a, b) {
    const nieuwste = a.laatsteRonde === b.laatsteRonde ? vasteKeuze(a, b) : a.laatsteRonde > b.laatsteRonde ? a : b;
    const samen = {
      hoogsteLevel: Math.max(a.hoogsteLevel, b.hoogsteLevel),
      oefenwoorden: kopie(nieuwste.oefenwoorden),
      stickers: voegStickersSamen(a.stickers, b.stickers),
      laatsteRonde: Math.max(a.laatsteRonde, b.laatsteRonde),
    };
    if (a.laatsteLevelGehaald || b.laatsteLevelGehaald) samen.laatsteLevelGehaald = true;
    return samen;
  }

  // The rekenspel's progress (see js/rekenspel.js) only grows: per spoor the highest open level,
  // per sticker the highest count. A part neither side has yet stays missing.
  function voegRekenspelSamen(a, b) {
    const samen = {};
    if (a.hoogsteLevel || b.hoogsteLevel) {
      samen.hoogsteLevel = { ...a.hoogsteLevel };
      for (const [spoor, level] of Object.entries(b.hoogsteLevel || {})) {
        samen.hoogsteLevel[spoor] = Math.max(samen.hoogsteLevel[spoor] || 0, level);
      }
    }
    if (a.stickers || b.stickers) samen.stickers = voegStickersSamen(a.stickers, b.stickers);
    return samen;
  }

  const VOEG_SPEL_SAMEN = { letterspel: voegLetterspelSamen, rekenspel: voegRekenspelSamen };
  for (const spelNaam of SPELLEN) {
    if (!VOEG_SPEL_SAMEN[spelNaam]) throw new Error('Geen regel om samen te voegen voor ' + spelNaam);
  }

  // One speler as both sides know them; keeps `a`'s id, name and dier. Per spel: the side that
  // started it over more often wins entirely (its progress is newer than anything the other side
  // has); otherwise merged.
  function voegSpelerSamen(a, b) {
    const samen = { id: a.id, naam: a.naam, dier: a.dier, opnieuwBegonnen: {} };
    for (const spelNaam of SPELLEN) {
      const keerA = a.opnieuwBegonnen[spelNaam];
      const keerB = b.opnieuwBegonnen[spelNaam];
      samen.opnieuwBegonnen[spelNaam] = Math.max(keerA, keerB);
      if (keerA === keerB) samen[spelNaam] = VOEG_SPEL_SAMEN[spelNaam](a[spelNaam], b[spelNaam]);
      else samen[spelNaam] = kopie(keerA > keerB ? a[spelNaam] : b[spelNaam]);
    }
    return samen;
  }

  // Merges a device's saved record (version 3) into the gezin's, giving a new record; neither is
  // changed. Call it as voegSamen(gezin, apparaat): the gezin's spelers come first, in its order,
  // then the device's new ones. The progress is the same in either order, but the order of
  // spelers and stickers is not, so compare results by content, not as text.
  // Spelers are matched by id. With `koppelen` (the device joins the gezin for the first time), a
  // device speler that is the same child as a gezin speler without a match becomes that speler:
  // the gezin's id is kept and the device's id is added to `verwijderd`, so it never comes back.
  function voegSamen(gezin, apparaat, { koppelen = false } = {}) {
    for (const record of [gezin, apparaat]) {
      if (record.versie !== OPSLAG_VERSIE) {
        throw new Error(`Kan alleen opslagversie ${OPSLAG_VERSIE} samenvoegen, niet ${record.versie}`);
      }
    }
    const verwijderd = new Set(gezin.verwijderd.concat(apparaat.verwijderd));

    // The device's spelers not matched yet; a match is taken out of this list.
    const nietGevonden = apparaat.spelers.slice();
    function haalUitNietGevonden(past) {
      const i = nietGevonden.findIndex(past);
      return i < 0 ? null : nietGevonden.splice(i, 1)[0];
    }

    const paren = gezin.spelers.map((g) => ({ gezin: g, apparaat: haalUitNietGevonden((a) => a.id === g.id) }));
    if (koppelen) {
      for (const paar of paren.filter((p) => !p.apparaat)) {
        paar.apparaat = haalUitNietGevonden((a) => zelfdeKind(a, paar.gezin));
        if (paar.apparaat) verwijderd.add(paar.apparaat.id);
      }
    }
    const spelers = paren
      .map((p) => (p.apparaat ? voegSpelerSamen(p.gezin, p.apparaat) : kopie(p.gezin)))
      .concat(nietGevonden.map(kopie))
      .filter((s) => !verwijderd.has(s.id));
    return { versie: OPSLAG_VERSIE, spelers, verwijderd: [...verwijderd] };
  }

  return { voegSamen };
});
