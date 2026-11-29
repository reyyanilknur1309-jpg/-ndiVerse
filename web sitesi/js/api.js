/* ================= IndieVerse Hibrit Sunucu Köprüsü (js/api.js) =================
   Site Node.js sunucusundan (http://localhost:3000) açılırsa /api/veri uçlarıyla
   otomatik senkronize olur; düz Live Server veya dosya üzerinden açılırsa
   sessizce localStorage modunda çalışmaya devam eder.
================================================================================= */
(function () {
  if (typeof IV === "undefined") return;

  const YEREL_HARIC = new Set([
    "indieverse_oturum",
    "indieverse_oyuncu_id",
    "indieverse_peri_ayar",
    "indieverse_ses",
    "indieverse_v5_temiz",
    "indieverse_son_seviye"
  ]);

  IV.sunucuBagli = false;

  function durumGoster(bagli) {
    IV.sunucuBagli = bagli;
    const alt = document.querySelector(".footer-alt");
    if (!alt) return;
    let rozet = document.getElementById("sunucuDurum");
    if (!rozet) {
      rozet = document.createElement("span");
      rozet.id = "sunucuDurum";
      rozet.className = "sunucu-rozet";
      alt.appendChild(document.createTextNode(" · "));
      alt.appendChild(rozet);
    }
    rozet.className = "sunucu-rozet " + (bagli ? "online" : "yerel");
    rozet.textContent = bagli ? "Sunucuya Bağlı (Canlı)" : "Yerel Depolama Modu";
  }

  /* IV.yaz çağrıldığında sunucu açıksa arka planda POST /api/veri/:anahtar gönder */
  const eskiYaz = IV.yaz;
  IV.yaz = function (anahtar, deger) {
    eskiYaz.call(IV, anahtar, deger);
    if (IV.sunucuBagli && anahtar.startsWith("indieverse_") && !YEREL_HARIC.has(anahtar)) {
      fetch("/api/veri/" + encodeURIComponent(anahtar), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deger })
      }).catch(() => {});
    }
  };

  /* Başlangıçta /api/durum kontrolü yap */
  if (location.protocol.startsWith("http")) {
    fetch("/api/durum", { cache: "no-store" })
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (!d || !d.ok) { durumGoster(false); return; }
        durumGoster(true);
        return fetch("/api/veri", { cache: "no-store" })
          .then(r => r.json())
          .then(paket => {
            if (!paket || !paket.ok || !paket.veriler) return;
            let degisti = false;
            Object.entries(paket.veriler).forEach(([k, v]) => {
              if (!YEREL_HARIC.has(k) && v !== undefined && v !== null) {
                const eski = localStorage.getItem(k);
                const yeni = JSON.stringify(v);
                if (eski !== yeni) {
                  localStorage.setItem(k, yeni);
                  degisti = true;
                }
              }
            });
            if (degisti) window.dispatchEvent(new Event("storage"));
          });
      })
      .catch(() => durumGoster(false));
  } else {
    durumGoster(false);
  }
})();
