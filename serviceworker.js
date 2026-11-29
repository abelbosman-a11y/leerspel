// Service worker: keeps a copy of all the game's files, so the online game also opens without
// internet. It asks the network first (checking with the server, past the browser's own cache),
// so a new version shows up as soon as there is internet; the copy is used when the network
// fails or takes too long, as on a weak connection in the car. Requests to other sites, like
// Firestore, are never touched.
importScripts('data/bestanden.js');

// One copy per folder on the site: the real game and the test version keep their own.
const KOPIE = 'leerspel:' + self.registration.scope;
const OUDE_KOPIE = 'leerspel'; // the shared name before there was a test version
const GEDULD_MS = 3000; // how long to wait for the network before using the copy

const adres = (bestand) => new URL(bestand, self.registration.scope).href;
const NODIG = new Set(self.BESTANDEN.map(adres));
const PAGINA = adres('index.html');

// Each file on its own, so one file that fails to download doesn't leave the whole copy empty;
// a missing file is fetched again the next time it is used online.
async function bewaarAlles() {
  const kopie = await caches.open(KOPIE);
  await Promise.allSettled(self.BESTANDEN.map(async (bestand) => {
    const antwoord = await fetch(bestand, { cache: 'no-cache' });
    if (antwoord.ok) await kopie.put(adres(bestand), antwoord);
  }));
}

self.addEventListener('install', (event) => {
  event.waitUntil(bewaarAlles().then(() => self.skipWaiting()));
});

// Files that are no longer part of the game are removed from the copy.
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Only this folder's own files leave the old shared copy: the other version may still use it.
    if (await caches.has(OUDE_KOPIE)) {
      const oud = await caches.open(OUDE_KOPIE);
      for (const verzoek of await oud.keys()) {
        if (verzoek.url.startsWith(self.registration.scope)) await oud.delete(verzoek);
      }
    }
    const kopie = await caches.open(KOPIE);
    for (const verzoek of await kopie.keys()) {
      if (!NODIG.has(verzoek.url)) await kopie.delete(verzoek);
    }
    await self.clients.claim();
  })());
});

// Which file of the copy a request is for: the page itself for any visit to the game's address.
function bestandVoor(verzoek) {
  if (verzoek.mode === 'navigate') return PAGINA;
  const url = new URL(verzoek.url);
  url.search = '';
  return NODIG.has(url.href) ? url.href : null;
}

async function beantwoord(verzoek) {
  const bestand = bestandVoor(verzoek);
  const vanNetwerk = fetch(verzoek, { cache: 'no-cache' }).then((antwoord) => {
    if (antwoord.ok && bestand && !verzoek.url.includes('?')) {
      const bewaren = antwoord.clone();
      caches.open(KOPIE).then((kopie) => kopie.put(bestand, bewaren));
    }
    return antwoord;
  });
  if (!bestand) return vanNetwerk;
  const bewaard = await (await caches.open(KOPIE)).match(bestand);
  if (!bewaard) return vanNetwerk;
  // The network if it answers in time, otherwise the copy.
  const teLaat = new Promise((klaar) => setTimeout(() => klaar(bewaard), GEDULD_MS));
  return Promise.race([vanNetwerk.catch(() => bewaard), teLaat]);
}

self.addEventListener('fetch', (event) => {
  const verzoek = event.request;
  if (verzoek.method !== 'GET' || new URL(verzoek.url).origin !== self.location.origin) return;
  event.respondWith(beantwoord(verzoek));
});
