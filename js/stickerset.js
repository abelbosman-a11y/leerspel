// Stickerset: what the rekenspel, leesspel and schrijfspel share — their own set of stickers, one
// for every finished ronde (new ones first), and shuffling. No screen or browser code.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Leerspel = Object.assign(root.Leerspel || {}, api);
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function schud(lijst, random) {
    const uit = lijst.slice();
    for (let i = uit.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [uit[i], uit[j]] = [uit[j], uit[i]];
    }
    return uit;
  }

  // `stickers`: the spel's own set. `voortgang`: the chosen speler's progress for that spel (from
  // the spel module, docs/adr/0002), whose `stickers` list this fills in. Saving is up to the spel,
  // which saves once at the end of its ronde.
  function maakStickerSet({ stickers = [], random, voortgang }) {
    function verzameld() {
      const v = voortgang.lees();
      return (v && v.stickers) || [];
    }

    // A sticker for a finished ronde: one she doesn't have yet if there is one. Null without a set.
    function geef() {
      if (stickers.length === 0) return null;
      const nieuw = stickers.filter((s) => !verzameld().includes(s));
      const keuze = nieuw.length > 0 ? nieuw : stickers;
      const sticker = keuze[Math.floor(random() * keuze.length)];
      voortgang.lees().stickers = verzameld().concat(sticker);
      return sticker;
    }

    // Every sticker of the set with how often she has it (0 = still to collect).
    function stickerboek() {
      return stickers.map((sticker) => ({ sticker, aantal: verzameld().filter((s) => s === sticker).length }));
    }

    return { geef, stickerboek };
  }

  return { schud, maakStickerSet };
});
