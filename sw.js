const CACHE_NAME = 'deci-bourganeuf-v1';

const APP_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './Logo SDIS23.png',
  './cartes/Bourganeuf_Agglo_Officielle_IGN.jpg',
  './cartes/23012_Auriat_IGN.jpg',
  './cartes/23027_Bosmoreau-les-Mines_IGN.jpg',
  './cartes/23030_Bourganeuf_IGN.jpg',
  './cartes/23056_Chatelus-le-Marcheix_IGN.jpg',
  './cartes/23078_Faux-Mazuras_IGN.jpg',
  './cartes/23099_Janaillat_IGN.jpg',
  './cartes/23122_Mansat-la-Courriere_IGN.jpg',
  './cartes/23126_Masbaraud-Merignat_IGN.jpg',
  './cartes/23133_Montboucher_IGN.jpg',
  './cartes/23181_Saint-Amand-Jartoudeix_IGN.jpg',
  './cartes/23189_Saint-Dizier-Leyrenne_IGN.jpg',
  './cartes/23205_Saint-Junien-la-Bregere_IGN.jpg',
  './cartes/23223_Saint-Moreil_IGN.jpg',
  './cartes/23227_Saint-Pardoux-Morterolles_IGN.jpg',
  './cartes/23232_Saint_Pierre_Bellevue.jpg',
  './cartes/23230_Saint-Pierre-Cherignat_IGN.jpg',
  './cartes/23237_Saint-Priest-Palus_IGN.jpg',
  './cartes/23173_Soubrebost_IGN.jpg',
  './cartes/23253_Thauron_IGN.jpg',
  './cartes/23260_Vidaillat_IGN.jpg'
];

// Installation : mise en cache de l'application et des 21 cartes
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const url of APP_ASSETS) {
        try {
          await cache.add(url);
        } catch (err) {
          console.warn('Impossible de mettre en cache :', url, err);
        }
      }
    }).then(() => self.skipWaiting())
  );
});

// Activation : nettoyage des anciens caches si on change v1 en v2 plus tard
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Lecture : sert en priorité depuis le cache local (fonctionne hors ligne)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
        }
        return networkResponse;
      });
    })
  );
});