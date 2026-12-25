// Offline spielbar: erst Netz (damit neue Fragen ankommen), sonst Kopie.
const CACHE = 'vierfach';
const DATEIEN = ['./', 'index.html', 'fragen.js', 'logik.js'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(antwort => {
    if (antwort.ok) { const kopie = antwort.clone(); caches.open(CACHE).then(c => c.put(e.request, kopie)); }
    return antwort;
  }).catch(() => caches.match(e.request)));
});
