// Keep the guide available on the train. Only same-origin app assets are cached.
// Change this version when editing the app shell or its data.
const prefix = 'tokyo-pocket-shell-' + self.registration.scope + '-';
const shell = prefix + '5';
const assets = [
  './manifest.json',
  './assets/tokyo-180.png',
  './assets/tokyo-192.png',
  './assets/tokyo-512.png',
  './index.html',
  './style.css',
  './app.js',
  './atlas.js',
  './map.js',
  './guide.js',
  './common.js',
  './data/bounds.js',
  './data/hotel.js',
  './data/phrases.js',
  './data/routes.js',
  './data/places.js',
  './vendor/leaflet.js',
  './vendor/leaflet.css',
  './vendor/fflate.js',
  './vendor/icons.js',
  './assets/pin.svg',
  './assets/inter-latin-wght-normal.woff2',
  './assets/inter-latin-ext-wght-normal.woff2',
  './assets/prints-1.webp',
  './assets/prints-2.webp',
];
const urls = new Set(assets.map((file) => new URL(file, self.registration.scope).href));
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(shell).then((cache) => cache.addAll(assets)));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key.startsWith(prefix) && key !== shell).map((key) => caches.delete(key)),
        ),
      ),
  );
});
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  // Fragment links such as #hotel use the same cached document as the map.
  const href = request.url.split('#', 1)[0];
  const url = href === self.registration.scope ? new URL('index.html', href).href : href;
  if (urls.has(url)) {
    event.respondWith(caches.open(shell).then(async (cache) => (await cache.match(url)) || fetch(request)));
  }
});
