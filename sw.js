const C = 'trad-v1', L = 'https://cdnjs.cloudflare.com/ajax/libs/';
const SHELL = ['./', L+'leaflet/1.9.4/leaflet.min.css', L+'leaflet/1.9.4/leaflet.min.js', L+'proj4js/2.11.0/proj4.js', L+'jszip/3.10.1/jszip.min.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(SHELL))); });
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(C).then(async c => {
    const page = e.request.mode === 'navigate';
    const hit = await c.match(e.request) || (page ? await c.match('./') : undefined);
    const net = fetch(page ? e.request.url : e.request, page ? { cache: 'no-cache' } : undefined)
      .then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    net.catch(() => {});
    if (!hit) return net;
    // Sidan: hämta nyaste versionen om nätet svarar inom 4 s. Övrigt: sparad kopia direkt.
    if (page) return Promise.race([net.then(r => r.ok ? r : hit, () => hit), new Promise(ok => setTimeout(ok, 4000, hit))]);
    return hit;
  }));
});
