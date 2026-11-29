/* ================= IndieVerse Service Worker (PWA) ================= */
const ONBELLEK = "indieverse-v4";
const DOSYALAR = [
  "./",
  "./index.html",
  "./oyuncu.html",
  "./oyun.html",
  "./gelistirici.html",
  "./ag.html",
  "./topluluk.html",
  "./uye.html",
  "./profil.html",
  "./manifest.json",
  "./css/stil.css",
  "./js/ortak.js",
  "./js/efekt.js",
  "./js/pro.js",
  "./js/peri.js",
  "./js/ana.js",
  "./js/oyuncu.js",
  "./js/oyun.js",
  "./js/gelistirici.js",
  "./js/ag.js",
  "./js/topluluk.js",
  "./js/uye.js",
  "./js/profil.js",
  "./img/logo.png",
  "./img/peri.png",
  "./img/ikon-192.png",
  "./img/ikon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(ONBELLEK).then(c => c.addAll(DOSYALAR)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(isimler =>
      Promise.all(isimler.filter(n => n !== ONBELLEK).map(n => caches.delete(n)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then(yanit => {
        if (yanit && yanit.status === 200 && yanit.type === "basic") {
          const kopya = yanit.clone();
          caches.open(ONBELLEK).then(c => c.put(e.request, kopya)).catch(() => {});
        }
        return yanit;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match("./index.html")))
  );
});
