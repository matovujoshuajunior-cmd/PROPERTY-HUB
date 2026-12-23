/* Property Hub Uganda — Service Worker
 * v4 — fixes: "TypeError: Failed to convert value to 'Response'"
 *
 * Rules enforced here:
 *  1. event.respondWith() ALWAYS receives a real Response — never undefined.
 *  2. A failed install must not leave the shell cache empty.
 *  3. Supabase / Web3Forms / CDNs are never intercepted (cross-origin).
 *  4. Only hash-named /assets/* files are cache-first (safe across deploys).
 */

const VERSION      = 'ph-v4';
const SHELL_CACHE  = VERSION + '-shell';
const ASSET_CACHE  = VERSION + '-assets';

const SHELL = ['/', '/index.html'];

// Never intercept these — separate apps, static SEO pages, or API surfaces.
const BYPASS_PREFIX = [
  '/ops-console/', '/guides/', '/brokers/', '/services/',
  '/rest/', '/auth/', '/storage/', '/functions/'
];

const IMMUTABLE_DIR = '/assets/';
const ASSET_EXT = /\.(js|mjs|css|woff2?|ttf|png|jpe?g|gif|svg|webp|avif|ico)$/i;
const DOC_EXT   = /\.(html|xml|txt|webmanifest|json)$/i;

/* ---------- INSTALL ---------- */
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    // allSettled: one 404 (e.g. missing manifest) must NOT abort the whole install.
    await Promise.allSettled(
      SHELL.map((url) => cache.add(new Request(url, { cache: 'reload' })))
    );
    await self.skipWaiting();
  })());
});

/* ---------- ACTIVATE ---------- */
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

/* ---------- UPDATE PROMPT ---------- */
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

/* ---------- FALLBACKS (always a Response) ---------- */
function offlinePage() {
  return new Response(
    '<!doctype html><html lang="en"><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Offline | Property Hub Uganda</title>' +
    '<body style="font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;' +
    'color:#1e293b;display:flex;min-height:100vh;align-items:center;justify-content:center;' +
    'margin:0;padding:1.5rem;text-align:center">' +
    '<div><div style="font-size:3rem">🏠</div>' +
    '<h1 style="margin:.5rem 0">You are offline</h1>' +
    '<p style="color:#64748b;margin:0 0 1.25rem">Check your connection and try again.</p>' +
    '<button onclick="location.reload()" style="padding:.75rem 1.5rem;border:0;' +
    'border-radius:.75rem;background:#4f46e5;color:#fff;font-weight:600;cursor:pointer">' +
    'Retry</button></div></body></html>',
    { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

function offlineAsset() {
  return new Response('', { status: 504, statusText: 'Offline' });
}

/* ---------- FETCH ---------- */
self.addEventListener('fetch', (event) => {
  const req = event.request;

  if (req.method !== 'GET') return;
  if (req.cache === 'only-if-cached' && req.mode !== 'same-origin') return;

  let url;
  try { url = new URL(req.url); } catch (_) { return; }

  if (url.origin !== self.location.origin) return;   // Supabase, Web3Forms, CDNs → untouched
  if (url.pathname === '/sw.js') return;             // never cache the worker itself
  if (BYPASS_PREFIX.some((p) => url.pathname.startsWith(p))) return;
  if (DOC_EXT.test(url.pathname) && url.pathname !== '/index.html') return;

  /* --- Navigations: network-first, guaranteed fallback --- */
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res && res.ok && !res.redirected) {
          const cache = await caches.open(SHELL_CACHE);
          cache.put('/index.html', res.clone()).catch(() => {});
        }
        return res;
      } catch (_) {
        const cached = await caches.match('/index.html');
        return cached || offlinePage();              // ← never undefined
      }
    })());
    return;
  }

  /* --- Hash-named build assets only: cache-first --- */
  const immutable = url.pathname.startsWith(IMMUTABLE_DIR) && ASSET_EXT.test(url.pathname);
  if (!immutable) return;                            // everything else → straight to network

  event.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.status === 200 && res.type === 'basic') {
        const cache = await caches.open(ASSET_CACHE);
        cache.put(req, res.clone()).catch(() => {});
      }
      return res;
    } catch (_) {
      return offlineAsset();                         // ← never undefined
    }
  })());
});
