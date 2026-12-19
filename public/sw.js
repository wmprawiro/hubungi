// Naikkan versi setiap kali strategi cache atau isi /logos/ berubah; cache lama dihapus saat activate.
const CACHE_NAME = 'hubungi-net-v3';
const CORE_ASSETS = ['/', '/manifest.webmanifest'];
// Berkas di sini jarang berubah (nama /_astro/ memakai hash), jadi cukup diambil sekali.
const CACHE_FIRST = /^\/(_astro|logos)\//;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

async function fetchAndStore(event) {
  const response = await fetch(event.request);
  if (response.ok) {
    const copy = response.clone();
    event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)));
  }
  return response;
}

async function cacheFirst(event) {
  return (await caches.match(event.request)) ?? fetchAndStore(event);
}

// HTML dan data: selalu coba jaringan dulu supaya nomor yang sudah dikoreksi langsung tampil.
async function networkFirst(event) {
  try {
    return await fetchAndStore(event);
  } catch {
    const cached = await caches.match(event.request);
    if (cached) return cached;
    const home = event.request.mode === 'navigate' ? await caches.match('/') : undefined;
    return home ?? Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(CACHE_FIRST.test(url.pathname) ? cacheFirst(event) : networkFirst(event));
});
