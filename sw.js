const C = 'rangpur-app-v3';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'main.js', 'config.js', 'data.js', 'geo.js', 'layers.js', 'controls.js', 'three.module.min.js', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('rangpur-app-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = e.request.url;
  if (e.request.method !== 'GET' || !url.startsWith(self.location.origin) || url.endsWith('rangpur.json')) return;
  const net = fetch(e.request).then(async r => {
    if (r.ok) await (await caches.open(C)).put(e.request, r.clone());
    return r;
  });
  e.waitUntil(net.catch(() => {}));
  // After 3 s without an answer, use the saved copy if there is one.
  const slow = new Promise(res => setTimeout(res, 3000)).then(() => caches.match(e.request)).then(hit => hit || net);
  e.respondWith(Promise.race([net, slow]).catch(() => caches.match(e.request)));
});
