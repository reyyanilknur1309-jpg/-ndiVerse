/* ================= IndieVerse Service Worker (PWA) ================= */
const ONBELLEK = "indieverse-v250";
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
  "./js/ikon.js",
  "./js/katalog.js",
  "./js/ortak.js",
  "./js/api.js",
  "./js/efekt.js",
  "./js/pro.js",
  "./js/peri.js",
  "./js/ana.js",
  "./js/mini-oyun.js",
  "./img/buyulu-pusula.png",
  "./img/dalga-ayirici.png",
  "./img/gece-ejderha.jpg",
  "./js/pro22.js",
  "./js/profil-pro.js",
  "./js/oyuncu.js",
  "./js/oyun.js",
  "./js/gelistirici.js",
  "./js/ag.js",
  "./js/topluluk.js",
  "./js/uye.js",
  "./js/profil.js",
  "./img/logo.png",
  "./img/peri.png",
  "./img/sticker-kod.png",
  "./img/sticker-fikir.png",
  "./img/peri-yuva.png",
  "./img/peri-yuva-oturan.png",
  "./img/sualti.png",
  "./img/dalga-ejderha.png",
  "./img/seviye-yumurta.png",
  "./img/seviye-bebek.png",
  "./img/seviye-bebek-128.png",
  "./img/ikon-192.png",
  "./img/ikon-512.png",
  "./img/sticker-kalp.png",
  "./img/sticker-ates.png",
  "./img/sticker-parilti.png",
  "./img/sticker-ejder.png",
  "./audio/lira-hosgeldin.mp3",
  "./audio/lira-xp.mp3",
  "./audio/lira-evrim.mp3",
  "./audio/lira-yardim.mp3"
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
