const C = 'city3d-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'main.js', 'city.js', 'camera.js', 'config.js', 'data.js', 'geo.js', 'landmarks.js', 'three.module.min.js', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('city3d-v') && n !== C).map(n => caches.delete(n))))));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && e.request.url.startsWith(self.location.origin)) e.respondWith(caches.open(C).then(c => c.match(e.request)).then(h => h || fetch(e.request))); });
