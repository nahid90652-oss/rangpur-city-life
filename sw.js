const C = 'rangpur-app-v2';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'main.js', 'config.js', 'data.js', 'geo.js', 'layers.js', 'controls.js', 'three.module.min.js', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.delete('rangpur-app-v1').then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = e.request.url;
  if (e.request.method !== 'GET' || !url.startsWith(self.location.origin) || url.endsWith('rangpur.json')) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request)));
});
