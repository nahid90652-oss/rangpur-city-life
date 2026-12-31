const C = 'rangpur-app-v6';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'main.js', 'config.js', 'landmarks.js', 'data.js', 'geo.js', 'layers.js', 'controls.js', 'three.module.min.js', 'icon-192.png', 'icon-512.png'];
// Every app file comes from one saved set, so old and new files are never mixed.
// A new version waits until all windows of the app are closed.
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('rangpur-app-') && k !== C).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  const url = e.request.url;
  if (e.request.method !== 'GET' || !url.startsWith(self.location.origin) || url.endsWith('rangpur.json')) return;
  e.respondWith(caches.open(C).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
