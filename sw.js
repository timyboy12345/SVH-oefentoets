// Network first: visitors always get the latest version when online, and the
// cached copy when offline or when the network is too slow.
const PREFIX = 'svh-';
const CACHE = `${PREFIX}oefentoets-v5`;
const TIMEOUT_MS = 3000;
// test/app.test.js checks that every file the app needs is listed here.
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './questions.json',
  './data/theory.json',
  './data/flashcards.json',
  './fonts/bitter-latin.woff2',
  './fonts/source-sans-3-latin.woff2',
  './icons/favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './js/home.js',
  './js/logic.js',
  './js/main.js',
  './js/pwa.js',
  './js/quiz.js',
  './js/results.js',
  './js/router.js',
  './js/storage.js',
  './js/study.js',
  './js/tally.js',
  './js/ui.js',
  './views/home.html',
  './views/quiz.html',
  './views/results.html',
  './views/study.html'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    // Other apps on the same github.io domain share this cache storage, so only remove our own.
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  const network = fetch(request.url, { cache: 'no-cache' }).then(async response => {
    if (response.ok) {
      const copy = response.clone();
      const cache = await caches.open(CACHE);
      await cache.put(request.url, copy).catch(() => {});
    }
    return response;
  });
  event.waitUntil(network.catch(() => {}));
  event.respondWith(respond(request, network));
});

async function respond(request, network) {
  const timeout = new Promise(resolve => setTimeout(resolve, TIMEOUT_MS));
  const response = await Promise.race([network, timeout]).catch(() => null);
  if (response) return response;
  const cache = await caches.open(CACHE);
  return (await cache.match(request.url, { ignoreSearch: true })) || network;
}
