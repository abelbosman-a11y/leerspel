// Service worker: keeps a copy of all the game's files, so the online game also opens without
// internet. It always asks the network first, so a new version shows up as soon as there is
// internet; the copy is only used when the network fails. Firestore (another origin) is never
// touched.
importScripts('data/bestanden.js');

const KOPIE = 'leerspel';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(KOPIE)
      .then((kopie) => kopie.addAll(self.BESTANDEN.map((bestand) => new Request(bestand, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

// Files that are no longer part of the game are removed from the copy.
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const nodig = new Set(self.BESTANDEN.map((bestand) => new URL(bestand, self.registration.scope).href));
    const kopie = await caches.open(KOPIE);
    for (const verzoek of await kopie.keys()) {
      if (!nodig.has(verzoek.url)) await kopie.delete(verzoek);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const verzoek = event.request;
  if (verzoek.method !== 'GET' || new URL(verzoek.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(verzoek)
      .then((antwoord) => {
        if (antwoord.ok) {
          const bewaren = antwoord.clone();
          caches.open(KOPIE).then((kopie) => kopie.put(verzoek, bewaren));
        }
        return antwoord;
      })
      .catch(async () => {
        const bewaard = await caches.match(verzoek, { ignoreSearch: true });
        if (bewaard) return bewaard;
        if (verzoek.mode === 'navigate') return caches.match('index.html');
        return Response.error();
      }),
  );
});
