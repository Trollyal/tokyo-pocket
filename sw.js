// Keep the guide available on the train. Only same-origin app assets are cached.
// Change this version when editing the app shell or its data.
const shell = 'tokyo-pocket-shell-2';
const assets = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './atlas.js',
  './map.js',
  './guide.js',
  './common.js',
  './data/bounds.js',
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
          keys
            .filter((key) => key.startsWith('tokyo-pocket-shell-') && key !== shell)
            .map((key) => caches.delete(key)),
        ),
      ),
  );
});
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method === 'GET' && urls.has(request.url)) {
    event.respondWith(
      caches.open(shell).then(async (cache) => (await cache.match(request)) || fetch(request)),
    );
  }
});
