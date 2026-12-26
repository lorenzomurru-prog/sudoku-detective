// Offline: i file del gioco vengono dalla rete se c'è, altrimenti dalla copia salvata.
// Caratteri ed effetti, a versione fissa, vengono sempre dalla copia salvata.
const CACHE = 'sudoku-detective-2';
const OWN = ['./', 'engine.js', 'levels.js', 'story.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-180.png'];
const FONTS = 'https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Archivo:wght@400;600;700&display=swap';
const LIBS = ['canvas-confetti@1.9.3/dist/confetti.browser.js', 'rough-notation@0.5.1/lib/rough-notation.iife.js', 'zzfx@1.3.2/ZzFX.js'].map(p => 'https://cdn.jsdelivr.net/npm/' + p);
const FAR = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(OWN.map(u => new Request(u, { cache: 'reload' })));
  // Senza questi il gioco funziona lo stesso: un errore non blocca l'installazione.
  await Promise.allSettled([...LIBS.map(u => c.add(u)), (async () => {
    const res = await fetch(FONTS);
    await c.put(FONTS, res.clone());
    await Promise.allSettled([...(await res.text()).matchAll(/url\((https:[^)]+)\)/g)].map(m => c.add(m[1])));
  })()]);
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('sudoku-detective-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const { request: r } = e, own = r.url.startsWith(self.registration.scope);
  if (r.method !== 'GET' || !own && !FAR.test(r.url)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), key = r.mode === 'navigate' ? './' : r;
    const saved = () => c.match(key, { ignoreVary: true, ignoreSearch: own });
    if (!own) return await saved() || fetch(r);
    try {
      const res = await fetch(r, { signal: AbortSignal.timeout(4000) });
      if (res.ok) e.waitUntil(c.put(key, res.clone()));
      return res;
    } catch { return await saved() || Response.error(); }
  })());
});
