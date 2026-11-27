// Opslag: loads and saves all spelers and their progress.
// Passed into the spel module from outside, so it can later be swapped
// (local storage, Firebase) without changing the spel module.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Leerspel = Object.assign(root.Leerspel || {}, api);
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // In-memory opslag: used by tests, and by the game until spelers are saved for real.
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

  return { maakGeheugenOpslag };
});
