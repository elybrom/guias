/* Devocionales PWA */
const PREFIX = "eli-devocionales-";
const VERSION = PREFIX + "v6-20261231-rvr1960";
const BASE = new URL("./", self.registration.scope);
const SHELL = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "atlas.json"];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await Promise.all(SHELL.map(async path => {
      const url = new URL(path, BASE).href;
      try {
        const res = await fetch(new Request(url, {cache:"reload"}));
        if (res.ok) await cache.put(url, res);
      } catch (e) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const old = keys.filter(k => k.startsWith(PREFIX) && k !== VERSION);
    const cache = await caches.open(VERSION);
    // Conserva los libros bíblicos ya visitados para leerlos sin conexión.
    for (const k of old) {
      const prev = await caches.open(k);
      for (const req of await prev.keys()) {
        // No conservar textos bíblicos anteriores: ahora usan ortografía actualizada.
        if ((req.url.includes("/biblia/rv1909/") && req.url.includes("?v=20261231")) || req.url.includes("/biblia/rvr1960/") || req.url.includes("/biblia/strong/") || req.url.split("?")[0].endsWith("/diarios.json")) {
          if (!(await cache.match(req))) {
            const res = await prev.match(req);
            if (res) await cache.put(req, res);
          }
        }
      }
      await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

function cleanKey(req) {
  const u = new URL(req.url);
  u.search = "";
  u.hash = "";
  if (u.href === BASE.href) return new URL("index.html", BASE).href;
  return u.href;
}

async function networkFirst(req, event) {
  const cache = await caches.open(VERSION);
  const key = cleanKey(req);
  try {
    // Revalida con el servidor; nunca devuelve datos guardados si hay conexión.
    const res = await fetch(req.url, {cache:"no-store", credentials:"same-origin"});
    if (res.ok) {
      const copy = res.clone();
      event.waitUntil(cache.put(key, copy).catch(() => {}));
      return res;
    }
    if (res.status >= 500) {
      const saved = await cache.match(key);
      if (saved) return saved;
    }
    return res;
  } catch (e) {
    const saved = await cache.match(key);
    if (saved) return saved;
    if (req.mode === "navigate") {
      const home = await cache.match(new URL("index.html", BASE).href);
      if (home) return home;
    }
    return new Response("Sin conexión", {status:503, statusText:"Sin conexión", headers:{"Content-Type":"text/plain; charset=utf-8"}});
  }
}

async function cacheFirst(req, event) {
  const cache = await caches.open(VERSION);
  const key = req.url;
  const saved = await cache.match(key);
  if (saved) return saved;
  const res = await fetch(req);
  if (res && (res.ok || res.type === "opaque")) {
    const copy = res.clone();
    event.waitUntil(cache.put(key, copy).catch(() => {}));
  }
  return res;
}

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);

  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") {
    event.respondWith(cacheFirst(req, event));
    return;
  }
  if (u.origin !== self.location.origin || !u.pathname.startsWith(BASE.pathname)) return;
  if (u.pathname.endsWith("/sw.js")) return;

  const rel = u.pathname.slice(BASE.pathname.length);
  if (rel.startsWith("biblia/rv1909/") || rel.startsWith("biblia/rvr1960/") || rel.startsWith("biblia/strong/") || rel.startsWith("img/") || rel.startsWith("icons/")) {
    event.respondWith(cacheFirst(req, event));
    return;
  }
  // diarios.json, páginas y demás datos: siempre red primero.
  event.respondWith(networkFirst(req, event));
});
