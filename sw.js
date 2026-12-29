// Keeps a copy of the portal and every game on the device so they open with no connection.
// Pages and scripts are fetched fresh whenever there is a connection, so updates
// show up on the next launch; the saved copy is only used when the network is
// missing or too slow.
const CACHE = 'riftwardens-v6';
const FILES = ['./', 'index.html', 'shell.js', 'wardens/index.html', 'sunspark/index.html',
  'voidswarm/index.html', 'prismway/index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function keep(event, url, res) {
  if (res.ok) { const copy = res.clone(); event.waitUntil(caches.open(CACHE).then(c => c.put(url, copy))); }
  return res;
}
// Pages and scripts: network first, saved copy after 3.5 seconds or when offline.
async function pageFirst(event) {
  const url = event.request.url;
  const fresh = fetch(url, { cache: 'no-cache' }).then(res => keep(event, url, res));
  event.waitUntil(fresh.catch(() => {}));
  const quick = await Promise.race([fresh.catch(() => null), new Promise(done => setTimeout(() => done(null), 3500))]);
  if (quick && quick.ok) return quick;
  return (await caches.match(url, { ignoreSearch: true }))
    || (url.endsWith('/') && await caches.match(url + 'index.html')) || fresh;
}
// Icons and the manifest: saved copy first, refreshed in the background.
async function savedFirst(event) {
  const url = event.request.url;
  const hit = await caches.match(url, { ignoreSearch: true });
  const fresh = fetch(event.request).then(res => keep(event, url, res));
  event.waitUntil(fresh.catch(() => {}));
  return hit || fresh;
}
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/') || /\.(html|js)$/.test(url.pathname);
  event.respondWith(isPage ? pageFirst(event) : savedFirst(event));
});
