// Zápisník i bez internetu. S připojením se bere vždy čerstvý soubor, bez něj uložená kopie.
// Po přidání souboru ho doplň do seznamu, hlídá to tests/offline.test.js.
const SKLAD = 'zapisnik-1', ZAKLAD = new URL('./', self.location).href;
const SOUBORY = [
  './',
  'css/style.css',
  'fonts/alegreya-latin-700-normal.woff2',
  'fonts/alegreya-latin-ext-700-normal.woff2',
  'fonts/alegreya-sans-latin-400-normal.woff2',
  'fonts/alegreya-sans-latin-700-normal.woff2',
  'fonts/alegreya-sans-latin-ext-400-normal.woff2',
  'fonts/alegreya-sans-latin-ext-700-normal.woff2',
  'fonts/caveat-latin-600-normal.woff2',
  'fonts/caveat-latin-ext-600-normal.woff2',
  'icons/ikona-192.png',
  'icons/ikona-512.png',
  'icons/ikona-apple-180.png',
  'icons/ikona-plna-512.png',
  'js/app.js',
  'js/art.js',
  'js/calendar.js',
  'js/cloud.js',
  'js/config.js',
  'js/katalog.js',
  'js/katastr.js',
  'js/nakup.js',
  'js/navod.js',
  'js/obce-data.js',
  'js/obce.js',
  'js/offline.js',
  'js/planner.js',
  'js/plants.js',
  'js/roky.js',
  'js/store.js',
  'js/tvar.js',
  'js/view3d.js',
  'js/weather.js',
  'manifest.webmanifest',
  'vendor/three.module.min.js',
];
const klic = url => { const u = new URL(url); return u.origin + u.pathname; };
// Buď se stáhne všechno, nebo se nezmění nic, ať se nepomíchají verze.
async function stahniVse(cache) {
  const vse = await Promise.all(SOUBORY.map(async s => { const url = new URL(s, ZAKLAD).href, r = await fetch(url, { cache }); if (!r.ok) throw new Error(url); return [url, r]; }));
  const sklad = await caches.open(SKLAD); await Promise.all(vse.map(([url, r]) => sklad.put(url, r)));
}
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(stahniVse('reload')); });
// Na stejné doméně můžou běžet i jiné weby, proto se maže jen vlastní starý sklad.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('zapisnik-') && x !== SKLAD).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'obnov') e.waitUntil(stahniVse('no-cache').catch(() => {})); });

let bezSite = 0; // po neúspěchu se chvíli nečeká na síť u každého souboru zvlášť
async function odpovez(url) {
  const sklad = await caches.open(SKLAD), mam = () => sklad.match(url);
  if (Date.now() < bezSite) { const u = await mam(); if (u) return u; }
  const stop = new AbortController(), cas = setTimeout(async () => { if (await mam()) stop.abort(); }, 3000);
  try {
    const r = await fetch(url, { cache: 'no-cache', signal: stop.signal }); clearTimeout(cas); bezSite = 0;
    if (r.ok) { await sklad.put(url, r.clone()); return r; }
    return await mam() || r;
  } catch (x) { clearTimeout(cas); bezSite = Date.now() + 15000; const u = await mam(); if (u) return u; throw x; }
}
self.addEventListener('fetch', e => {
  const url = klic(e.request.url); if (e.request.method !== 'GET' || !url.startsWith(ZAKLAD)) return; // počasí a katastr jdou rovnou ven
  if (e.request.mode === 'navigate') { if (url === ZAKLAD || url === ZAKLAD + 'index.html') e.respondWith(odpovez(ZAKLAD)); return; }
  if (SOUBORY.some(s => new URL(s, ZAKLAD).href === url)) e.respondWith(odpovez(url));
});
