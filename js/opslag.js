// Opslag: loads and saves all spelers and their progress.
// Passed into the spel module from outside, so it can later be swapped
// (local storage, Firebase) without changing the spel module.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Leerspel = Object.assign(root.Leerspel || {}, api);
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // In-memory opslag: used by tests, and as a fallback when the browser blocks local storage.
  function maakGeheugenOpslag() {
    let data = null;
    return {
      laad() {
        return data === null ? null : JSON.parse(JSON.stringify(data));
      },
      bewaar(nieuw) {
        data = JSON.parse(JSON.stringify(nieuw));
      },
    };
  }

  const SLEUTEL = 'leerspel';

  // Local-storage opslag: keeps everything in this browser on this device.
  // - A record that can't be read is moved aside to a backup key, so it is never overwritten.
  // - If the browser blocks or fills local storage (strict privacy settings, private mode),
  //   the game keeps working for this session with an in-memory opslag.
  function maakLocalStorageOpslag() {
    const reserve = maakGeheugenOpslag();
    let werkt = true;
    return {
      laad() {
        try {
          const tekst = localStorage.getItem(SLEUTEL);
          if (tekst === null) return null;
          try {
            return JSON.parse(tekst);
          } catch (e) {
            localStorage.setItem(SLEUTEL + '-kapot-' + Date.now(), tekst);
            localStorage.removeItem(SLEUTEL);
            return null;
          }
        } catch (e) {
          werkt = false;
          return reserve.laad();
        }
      },
      bewaar(data) {
        reserve.bewaar(data);
        if (!werkt) return;
        try {
          localStorage.setItem(SLEUTEL, JSON.stringify(data));
        } catch (e) {
          werkt = false;
        }
      },
    };
  }

  return { maakGeheugenOpslag, maakLocalStorageOpslag };
});
