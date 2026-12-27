/* ================= IndieVerse v22 - UI/UX, Arama, Karşılaştırma & Oyuncu Kartı ================= */
(function () {
  "use strict";

  const GOREV_KEY = "indieverse_kristal_gorevler_v22";
  const KARSILASTIR_KEY = "indieverse_karsilastir_v22";
  const GORUNUM_KEY = "indieverse_gorunum_v22";
  const REKOR_KEY = "indieverse_mini_rekor";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function katalogGetir() {
    if (Array.isArray(window.IVKatalog)) return window.IVKatalog;
    if (window.IV && typeof window.IV.tumOyunlar === "function") return window.IV.tumOyunlar();
    return [];
  }

  function oyunBul(id) {
    const k = katalogGetir();
    for (let i = 0; i < k.length; i++) {
      if (String(k[i].id) === String(id)) return k[i];
    }
    return null;
  }

  function aktifSayfa() {
    const p = (location.pathname || "").split("/").pop() || "index.html";
    return p.toLowerCase();
  }

  /* ---- Basit SVG İkonlar ---- */
  function svgIkon(ad, boyut) {
    const s = boyut || 18;
    const p = {
      ara: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
      ev: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>',
      kesfet: '<circle cx="12" cy="12" r="9"/><polygon points="10,10 15.5,8.5 14,14 8.5,15.5"/>',
      topluluk: '<path d="M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z"/>',
      profil: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/>',
      yukari: '<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>',
      izgara: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
      liste: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
      karsilastir: '<path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/>',
      indir: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/>',
      kristal: '<polygon points="12,2 20,9 12,22 4,9"/>',
      kapat: '<path d="M18 6L6 18M6 6l12 12"/>',
      goz: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>'
    };
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (p[ad] || "") + '</svg>';
  }

  /* ---- 1) Header Sağ Kapsülü (Arama + Erişilebilirlik) & Küresel Arama Modalı ---- */
  function headerDuzenle() {
    const header = document.querySelector("header");
    if (!header) return;

    let sagKap = header.querySelector(".header-aksiyon");
    if (!sagKap) {
      sagKap = document.createElement("div");
      sagKap.className = "header-aksiyon";
      header.appendChild(sagKap);
    }

    if (!document.getElementById("araAcBtn")) {
      const araBtn = document.createElement("button");
      araBtn.type = "button";
      araBtn.id = "araAcBtn";
      araBtn.className = "header-ikon-btn";
      araBtn.title = "Hızlı Arama (Ctrl + K)";
      araBtn.setAttribute("aria-label", "639 oyun içinde hızlı arama aç");
      araBtn.innerHTML = svgIkon("ara", 16) + '<span class="kisayol-etiket">Ara</span>';
      sagKap.appendChild(araBtn);
      araBtn.addEventListener("click", kureselAramaAc);
    }

    // Mevcut erişilebilirlik kapsülünü sağ kapsüle al
    const erisimKap = header.querySelector(".erisim-kap");
    if (erisimKap && erisimKap.parentElement !== sagKap) {
      sagKap.appendChild(erisimKap);
    }

    // Küresel arama modalı oluştur
    if (!document.getElementById("kureselAramaModal")) {
      const modal = document.createElement("div");
      modal.id = "kureselAramaModal";
      modal.className = "iv22-modal";
      modal.hidden = true;
      modal.innerHTML =
        '<div class="iv22-modal-kutu arama-kutu" role="dialog" aria-modal="true" aria-label="Hızlı oyun arama">' +
          '<div class="iv22-arama-ust">' +
            svgIkon("ara", 18) +
            '<input type="search" id="kureselAramaInput" placeholder="639 oyun içinde ara... (tür, oyun adı, yerli)" autocomplete="off">' +
            '<button type="button" class="iv22-kapat" id="kureselAramaKapat" aria-label="Aramayı kapat">' + svgIkon("kapat", 18) + '</button>' +
          '</div>' +
          '<div class="iv22-arama-ipucu">İpucu: <b>yerli</b>, <b>rpg</b>, <b>korku</b>, <b>co-op</b> yazabilirsin · Kapatmak için <b>ESC</b></div>' +
          '<div id="kureselAramaSonuc" class="iv22-arama-sonuc"></div>' +
        '</div>';
      document.body.appendChild(modal);

      modal.addEventListener("click", function (e) {
        if (e.target === modal) kureselAramaKapat();
      });
      modal.querySelector("#kureselAramaKapat").addEventListener("click", kureselAramaKapat);
      const inp = modal.querySelector("#kureselAramaInput");
      inp.addEventListener("input", function () { aramaSonucCiz(inp.value); });
    }

    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        kureselAramaAc();
      } else if (e.key === "Escape") {
        kureselAramaKapat();
        hizliOnizleKapat();
        karsilastirModalKapat();
      }
    });
  }

  function kureselAramaAc() {
    const modal = document.getElementById("kureselAramaModal");
    if (!modal) return;
    modal.hidden = false;
    document.body.classList.add("modal-acik");
    const inp = modal.querySelector("#kureselAramaInput");
    setTimeout(function () { inp.focus(); inp.select(); }, 30);
    aramaSonucCiz(inp.value);
  }

  function kureselAramaKapat() {
    const modal = document.getElementById("kureselAramaModal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-acik");
  }

  function aramaSonucCiz(sorgu) {
    const kap = document.getElementById("kureselAramaSonuc");
    if (!kap) return;
    const q = (sorgu || "").trim().toLowerCase();
    const katalog = katalogGetir();
    let liste = katalog;
    if (q) {
      liste = katalog.filter(function (o) {
        const yazi = [o.ad, o.tur, (o.studyo || o.gelistirici), o.aciklama, (o.anahtar || o.etiketler || []).join(" "), o.yerli ? "yerli turk turkiye" : ""].join(" ").toLowerCase();
        return yazi.indexOf(q) !== -1;
      });
    } else {
      liste = katalog.filter(function (o) { return o.yerli; }).slice(0, 6).concat(katalog.slice(0, 4));
    }
    const goster = liste.slice(0, 12);
    if (!goster.length) {
      kap.innerHTML = '<div class="iv22-bos">"' + esc(sorgu) + '" ile eşleşen oyun bulunamadı.</div>';
      return;
    }
    kap.innerHTML = goster.map(function (o) {
      return '<a class="iv22-arama-satir" href="oyun.html?id=' + encodeURIComponent(o.id) + '">' +
        '<div><b>' + esc(o.ad) + '</b>' + (o.yerli ? ' <span class="yerli-rozet-mini">Yerli</span>' : '') +
        '<span>' + esc(o.tur || "Bağımsız") + (o.yil ? " · " + esc(o.yil) : "") + (o.sure ? " · " + esc(o.sure) : "") + '</span></div>' +
        '<span class="iv22-arama-ok">İncele →</span>' +
      '</a>';
    }).join("") + (liste.length > 12 ? '<div class="iv22-arama-fazla">+' + (liste.length - 12) + ' sonuç daha — <a href="oyuncu.html?q=' + encodeURIComponent(q) + '">Katalogda tümünü gör</a></div>' : '');
  }

  /* ---- 2) Mobil Alt Gezinme Barı ---- */
  function mobilAltBarKur() {
    if (document.querySelector(".mobil-alt-bar")) return;
    const p = aktifSayfa();
    const uyeAktif = (p === "profil.html" || p === "uye.html") ? "aktif" : "";
    const bar = document.createElement("nav");
    bar.className = "mobil-alt-bar";
    bar.setAttribute("aria-label", "Mobil hızlı gezinme");
    bar.innerHTML =
      '<a href="index.html" class="' + (p === "index.html" || p === "" ? "aktif" : "") + '">' + svgIkon("ev", 19) + '<span>Ana Sayfa</span></a>' +
      '<a href="oyuncu.html" class="' + (p === "oyuncu.html" || p === "oyun.html" ? "aktif" : "") + '">' + svgIkon("kesfet", 19) + '<span>Keşfet</span></a>' +
      '<a href="topluluk.html" class="' + (p === "topluluk.html" ? "aktif" : "") + '">' + svgIkon("topluluk", 19) + '<span>Topluluk</span></a>' +
      '<a href="profil.html" class="' + uyeAktif + '">' + svgIkon("profil", 19) + '<span>Profil</span></a>';
    document.body.appendChild(bar);
  }

  /* ---- 3) Yukarı Çık Butonu ---- */
  function yukariButonKur() {
    if (document.getElementById("yukariBtn")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "yukariBtn";
    btn.className = "yukari-btn";
    btn.title = "Yukarı çık";
    btn.setAttribute("aria-label", "Sayfanın başına dön");
    btn.innerHTML = svgIkon("yukari", 18);
    document.body.appendChild(btn);
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: document.body.classList.contains("az-hareket") ? "auto" : "smooth" });
    });
    window.addEventListener("scroll", function () {
      btn.classList.toggle("gorunur", window.scrollY > 420);
    }, { passive: true });
  }

  /* ---- 4) Günlük Kristal Görevleri ---- */
  function gorevOku() {
    try { return JSON.parse(localStorage.getItem(GOREV_KEY) || "{}") || {}; } catch { return {}; }
  }
  function gorevTamamla(kod, xp) {
    const d = gorevOku();
    if (d[kod]) return;
    d[kod] = true;
    try { localStorage.setItem(GOREV_KEY, JSON.stringify(d)); } catch {}
    if (window.IV && typeof window.IV.xpKazan === "function" && xp) {
      window.IV.xpKazan("gorev", xp);
    }
    kristalGorevCiz();
  }
  window.IVGorev = { oku: gorevOku, tamamla: gorevTamamla };

  function kristalGorevKontrol() {
    // 1) Mini oyun rekor >= 50
    try {
      const rekor = Number(localStorage.getItem(REKOR_KEY) || 0) || 0;
      if (rekor >= 50) gorevTamamla("mini50", 25);
    } catch {}
    // 2) Yerli yapım inceleme (oyun.html?id=... üzerinde)
    if (aktifSayfa() === "oyun.html") {
      const params = new URLSearchParams(location.search);
      const id = params.get("id");
      const o = id && oyunBul(id);
      if (o && o.yerli) gorevTamamla("yerliIncele", 20);
    }
    // 3) Sihirbaz kullanımını dinle
    document.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("#sihirbazSonucBtn, [data-sihirbaz-bitir]")) {
        gorevTamamla("sihirbaz", 20);
      }
    });
  }

  function kristalGorevCiz() {
    const kap = document.getElementById("kristalGorevKutu");
    if (!kap) return;
    const d = gorevOku();
    const liste = [
      { kod: "yerliIncele", baslik: "Bir Yerli Yapım oyun incele", xp: 20, link: "oyuncu.html?kat=yerli", cta: "Yerli Oyunlar" },
      { kod: "sihirbaz", baslik: "3 soruluk Oyun Bulucu sihirbazını dene", xp: 20, link: "oyuncu.html#sihirbaz-alan", cta: "Sihirbaz" },
      { kod: "mini50", baslik: "Mini oyunda 50 puana ulaş", xp: 25, link: "index.html#mini-oyun-alan", cta: "Oyna" }
    ];
    const tamam = liste.filter(function (g) { return d[g.kod]; }).length;
    kap.innerHTML =
      '<div class="kristal-ust">' +
        '<div><b>' + svgIkon("kristal", 16) + ' Kristal Görevler</b><span>Gerçek etkileşimle XP topla</span></div>' +
        '<span class="kristal-sayac">' + tamam + ' / ' + liste.length + '</span>' +
      '</div>' +
      '<div class="kristal-liste">' +
        liste.map(function (g) {
          const bitti = Boolean(d[g.kod]);
          return '<div class="kristal-satir ' + (bitti ? "bitti" : "") + '">' +
            '<span class="kristal-durum">' + (bitti ? "✓" : "◇") + '</span>' +
            '<div class="kristal-metin"><b>' + esc(g.baslik) + '</b><small>+' + g.xp + ' XP</small></div>' +
            (bitti ? '<span class="kristal-bitti">Tamamlandı</span>' : '<a class="kristal-link" href="' + g.link + '">' + esc(g.cta) + ' →</a>') +
          '</div>';
        }).join("") +
      '</div>';
  }

  /* ---- 5) Günün Bağımsız Oyunu (Spotlight Vitrini) ---- */
  function gununOyunuCiz() {
    const kap = document.getElementById("gununOyunuKutu");
    if (!kap) return;
    const katalog = katalogGetir();
    if (!katalog.length) return;
    const bugun = new Date();
    const tohum = bugun.getFullYear() * 372 + (bugun.getMonth() + 1) * 31 + bugun.getDate();
    const oyun = katalog[tohum % katalog.length];
    kap.innerHTML =
      '<div class="spotlight-kart">' +
        '<img src="img/gece-ejderha.jpg" alt="" class="spotlight-arka" aria-hidden="true">' +
        '' +
        '<div class="spotlight-icerik">' +
          '<span class="spotlight-etiket">' + svgIkon("kristal", 13) + ' Günün Bağımsız Oyunu</span>' +
          '<h3>' + esc(oyun.ad) + (oyun.yerli ? ' <span class="yerli-rozet-mini">Yerli Yapım</span>' : '') + '</h3>' +
          '<p>' + esc(oyun.aciklama || "Özgün atmosferi ve bağımsız geliştirici dokunuşuyla bugünün öne çıkan keşfi.") + '</p>' +
          '<div class="spotlight-meta">' +
            '<span>' + esc(oyun.tur || "Bağımsız") + '</span>' +
            (oyun.yil ? '<span>' + esc(oyun.yil) + '</span>' : '') +
            (oyun.platformlar ? '<span>' + esc(Array.isArray(oyun.platformlar) ? oyun.platformlar.join(", ").toUpperCase() : oyun.platformlar) + '</span>' : '') +
          '</div>' +
          '<div class="spotlight-butonlar">' +
            '<a class="buton" href="oyun.html?id=' + encodeURIComponent(oyun.id) + '">Detayı İncele</a>' +
            '<button type="button" class="buton ikincil-buton" data-onizle-id="' + esc(oyun.id) + '">Hızlı Önizle</button><a class="buton ikincil-buton steam-btn" href="' + esc(oyun.steamUrl || ('https://store.steampowered.com/search/?term=' + encodeURIComponent(oyun.ad))) + '" target="_blank" rel="noopener">Steam&#39;de Gör ↗</a>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* ---- 6) Hızlı Önizleme (Quick-View) Modalı ---- */
  function hizliOnizleModalKur() {
    if (document.getElementById("hizliOnizleModal")) return;
    const modal = document.createElement("div");
    modal.id = "hizliOnizleModal";
    modal.className = "iv22-modal";
    modal.hidden = true;
    modal.innerHTML = '<div class="iv22-modal-kutu onizle-kutu" role="dialog" aria-modal="true" aria-label="Oyun hızlı önizleme"><div id="hizliOnizleIcerik"></div></div>';
    document.body.appendChild(modal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) hizliOnizleKapat();
    });
  }

  function hizliOnizleAc(id) {
    const o = oyunBul(id);
    if (!o) return;
    hizliOnizleModalKur();
    const modal = document.getElementById("hizliOnizleModal");
    const ic = document.getElementById("hizliOnizleIcerik");
    const etiketler = (o.anahtar || o.etiketler || []).slice(0, 6).map(function (t) { return '<span class="iv22-chip">' + esc(t) + '</span>'; }).join("");
    ic.innerHTML =
      '<div class="onizle-ust">' +
        '<div><span class="spotlight-etiket">' + esc(o.tur || "Bağımsız") + '</span>' +
        '<h3>' + esc(o.ad) + (o.yerli ? ' <span class="yerli-rozet-mini">Yerli Yapım</span>' : '') + '</h3></div>' +
        '<button type="button" class="iv22-kapat" id="onizleKapatBtn" aria-label="Kapat">' + svgIkon("kapat", 18) + '</button>' +
      '</div>' +
      '<p class="onizle-aciklama">' + esc(o.aciklama || "Bu bağımsız oyun için detay sayfasında inceleme bırakabilir ve 4 kriterde puan verebilirsin.") + '</p>' +
      '<div class="onizle-meta">' +
        '<div><span>Geliştirici</span><b>' + esc((o.studyo || o.gelistirici) || "Bağımsız") + '</b></div>' +
        '<div><span>Aşama</span><b>' + esc(o.asama === 'tam' ? 'Tam Sürüm' : (o.asama || 'Bağımsız')) + '</b></div>' +
        '<div><span>Süre</span><b>' + esc(o.sure ? (String(o.sure).indexOf('sa') !== -1 ? o.sure : o.sure + ' saat') : '—') + '</b></div>' +
        '<div><span>Platform</span><b>' + esc(Array.isArray(o.platformlar) ? o.platformlar.join(", ").toUpperCase() : (Array.isArray(o.platform) ? o.platform.join(", ") : (o.platform || "PC"))) + '</b></div>' +
      '</div>' +
      (etiketler ? '<div class="iv22-chip-liste">' + etiketler + '</div>' : '') +
      '<div class="onizle-aksiyon">' +
        '<a class="buton" href="oyun.html?id=' + encodeURIComponent(o.id) + '">Detay Sayfasına Git</a>' +
        '<button type="button" class="buton ikincil-buton" data-karsilastir-id="' + esc(o.id) + '">' + svgIkon("karsilastir", 15) + ' Karşılaştır</button><a class="buton ikincil-buton steam-btn" href="' + esc(o.steamUrl || ('https://store.steampowered.com/search/?term=' + encodeURIComponent(o.ad))) + '" target="_blank" rel="noopener">Steam&#39;de Gör ↗</a>' +
      '</div>';
    ic.querySelector("#onizleKapatBtn").addEventListener("click", hizliOnizleKapat);
    modal.hidden = false;
    document.body.classList.add("modal-acik");
  }

  function hizliOnizleKapat() {
    const modal = document.getElementById("hizliOnizleModal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-acik");
  }

  /* ---- 7) İki Oyunu Karşılaştır (VS Paneli) ---- */
  function karsilastirOku() {
    try {
      const d = JSON.parse(localStorage.getItem(KARSILASTIR_KEY) || "[]");
      return Array.isArray(d) ? d.slice(0, 2) : [];
    } catch { return []; }
  }
  function karsilastirYaz(arr) {
    try { localStorage.setItem(KARSILASTIR_KEY, JSON.stringify(arr.slice(0, 2))); } catch {}
    karsilastirDockCiz();
  }
  function karsilastirToggle(id) {
    const sId = String(id);
    let arr = karsilastirOku();
    if (arr.indexOf(sId) !== -1) {
      arr = arr.filter(function (x) { return x !== sId; });
    } else {
      if (arr.length >= 2) arr.shift();
      arr.push(sId);
    }
    karsilastirYaz(arr);
  }
  function karsilastirDockCiz() {
    const arr = karsilastirOku().map(oyunBul).filter(Boolean);
    let dock = document.getElementById("karsilastirDock");
    if (!arr.length) {
      if (dock) dock.remove();
      return;
    }
    if (!dock) {
      dock = document.createElement("div");
      dock.id = "karsilastirDock";
      dock.className = "karsilastir-dock";
      document.body.appendChild(dock);
    }
    dock.innerHTML =
      '<div class="dock-oyunlar">' +
        arr.map(function (o) {
          return '<span class="dock-chip">' + esc(o.ad) + ' <button type="button" data-karsilastir-id="' + esc(o.id) + '" aria-label="Çıkar">×</button></span>';
        }).join("") +
        (arr.length === 1 ? '<span class="dock-ipucu">Karşılaştırmak için 1 oyun daha seç</span>' : '') +
      '</div>' +
      '<div class="dock-aksiyon">' +
        '<button type="button" class="buton kucuk-btn" id="vsAcBtn" ' + (arr.length < 2 ? 'disabled' : '') + '>' + svgIkon("karsilastir", 14) + ' VS Karşılaştır</button>' +
        '<button type="button" class="dock-temizle" id="vsTemizleBtn">Temizle</button>' +
      '</div>';
    dock.querySelector("#vsTemizleBtn").addEventListener("click", function () { karsilastirYaz([]); });
    const vsBtn = dock.querySelector("#vsAcBtn");
    if (vsBtn && arr.length === 2) vsBtn.addEventListener("click", function () { karsilastirModalAc(arr[0], arr[1]); });
  }
  function karsilastirModalAc(a, b) {
    let modal = document.getElementById("karsilastirModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "karsilastirModal";
      modal.className = "iv22-modal";
      modal.innerHTML = '<div class="iv22-modal-kutu vs-kutu" role="dialog" aria-modal="true" aria-label="Oyun karşılaştırma"><div id="karsilastirIcerik"></div></div>';
      document.body.appendChild(modal);
      modal.addEventListener("click", function (e) { if (e.target === modal) karsilastirModalKapat(); });
    }
    const sat = function (etiket, va, vb) {
      return '<tr><th>' + etiket + '</th><td>' + esc(va || "—") + '</td><td>' + esc(vb || "—") + '</td></tr>';
    };
    const ic = modal.querySelector("#karsilastirIcerik");
    ic.innerHTML =
      '<div class="onizle-ust"><h3>' + svgIkon("karsilastir", 18) + ' Yan Yana Karşılaştırma</h3><button type="button" class="iv22-kapat" id="vsKapatBtn" aria-label="Kapat">' + svgIkon("kapat", 18) + '</button></div>' +
      '<div class="vs-tablo-kap"><table class="vs-tablo">' +
        '<thead><tr><th>Özellik</th><th>' + esc(a.ad) + '</th><th>' + esc(b.ad) + '</th></tr></thead>' +
        '<tbody>' +
          sat("Tür", a.tur, b.tur) +
          sat("Geliştirici", (a.studyo || a.gelistirici), (b.studyo || b.gelistirici)) +
          sat("Aşama", a.asama === 'tam' ? 'Tam Sürüm' : (a.asama || '—'), b.asama === 'tam' ? 'Tam Sürüm' : (b.asama || '—')) +
          sat("Süre", a.sure ? a.sure + ' saat' : '—', b.sure ? b.sure + ' saat' : '—') +
          sat("Platform", Array.isArray(a.platformlar) ? a.platformlar.join(", ").toUpperCase() : (a.platform || "—"), Array.isArray(b.platformlar) ? b.platformlar.join(", ").toUpperCase() : (b.platform || "—")) +
          sat("Yerli Yapım", a.yerli ? "Evet (Türkiye)" : "Hayır", b.yerli ? "Evet (Türkiye)" : "Hayır") +
        '</tbody>' +
      '</table></div>' +
      '<div class="onizle-aksiyon">' +
        '<a class="buton" href="oyun.html?id=' + encodeURIComponent(a.id) + '">' + esc(a.ad) + ' →</a>' +
        '<a class="buton ikincil-buton" href="oyun.html?id=' + encodeURIComponent(b.id) + '">' + esc(b.ad) + ' →</a>' +
      '</div>';
    ic.querySelector("#vsKapatBtn").addEventListener("click", karsilastirModalKapat);
    modal.hidden = false;
    document.body.classList.add("modal-acik");
  }
  function karsilastirModalKapat() {
    const modal = document.getElementById("karsilastirModal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-acik");
  }

  /* ---- 8) Katalog Kartlarına Önizle/Karşılaştır + Görünüm Seçici ---- */
  function katalogGelismisKur() {
    const liste = document.getElementById("oyunListesi");
    if (!liste) return;

    // Görünüm seçici (Izgara / Liste) ekle
    if (!document.getElementById("gorunumBar")) {
      const bar = document.createElement("div");
      bar.id = "gorunumBar";
      bar.className = "gorunum-bar";
      bar.innerHTML =
        '<div id="aktifFiltreler" class="aktif-filtreler"></div>' +
        '<div class="gorunum-secici">' +
          '<button type="button" data-gorunum="izgara" title="Izgara görünümü">' + svgIkon("izgara", 15) + ' Izgara</button>' +
          '<button type="button" data-gorunum="liste" title="Kompakt liste görünümü">' + svgIkon("liste", 15) + ' Liste</button>' +
        '</div>';
      liste.parentElement.insertBefore(bar, liste);

      const uygula = function (mod) {
        liste.classList.toggle("kompakt-liste", mod === "liste");
        bar.querySelectorAll("button[data-gorunum]").forEach(function (b) {
          b.classList.toggle("aktif", b.getAttribute("data-gorunum") === mod);
        });
        try { localStorage.setItem(GORUNUM_KEY, mod); } catch {}
      };
      bar.querySelectorAll("button[data-gorunum]").forEach(function (b) {
        b.addEventListener("click", function () { uygula(b.getAttribute("data-gorunum")); });
      });
      uygula(localStorage.getItem(GORUNUM_KEY) || "izgara");
    }

    // Her karta ince Önizle / VS satırı enjekte et
    function kartlariZenginlestir() {
      liste.querySelectorAll(".kart").forEach(function (k) {
        if (k.querySelector(".kart-v22-aksiyon")) return;
        const link = k.querySelector('a[href*="oyun.html?id="]');
        if (!link) return;
        const m = link.getAttribute("href").match(/id=([^&]+)/);
        if (!m) return;
        const id = decodeURIComponent(m[1]);
        const row = document.createElement("div");
        row.className = "kart-v22-aksiyon";
        row.innerHTML =
          '<button type="button" data-onizle-id="' + esc(id) + '">' + svgIkon("goz", 13) + ' Önizle</button>' +
          '<button type="button" data-karsilastir-id="' + esc(id) + '">' + svgIkon("karsilastir", 13) + ' VS</button>';
        k.appendChild(row);
      });
    }
    kartlariZenginlestir();
    const obs = new MutationObserver(kartlariZenginlestir);
    obs.observe(liste, { childList: true, subtree: false });
  }

  /* ---- 9) Profilde İndirilebilir PNG Oyuncu Kartı ---- */
  function oyuncuKartiKur() {
    const alan = document.getElementById("profilAlan") || document.getElementById("istatistik-grafik-alan");
    if (!alan || aktifSayfa() !== "profil.html" || document.getElementById("oyuncuKartiBolum")) return;

    const sec = document.createElement("section");
    sec.id = "oyuncuKartiBolum";
    sec.className = "oyuncu-karti-bolum";
    sec.innerHTML =
      '<div class="oyuncu-karti-ust">' +
        '<div><h2>İndirilebilir Oyuncu Kartın</h2><p>Ejderha seviyeni, XP durumunu ve mini oyun rekorunu tek tıkla PNG görsel olarak indir.</p></div>' +
        '<button type="button" class="buton" id="kartIndirBtn">' + svgIkon("indir", 16) + ' PNG İndir</button>' +
      '</div>' +
      '<div class="oyuncu-karti-onizle"><canvas id="oyuncuKartiCanvas" width="1200" height="630"></canvas></div>';
    alan.parentElement.insertBefore(sec, alan.nextSibling);

    const canvas = sec.querySelector("#oyuncuKartiCanvas");
    const ctx = canvas.getContext("2d");

    function bilgiTopla() {
      let ad = "IndieVerse Kaşifi";
      let xp = 0;
      let seviye = "Balık";
      let oyunSayisi = 0;
      let rekor = 0;
      try {
        const oAd = window.IV && typeof window.IV.oturum === "function" ? window.IV.oturum() : null;
        if (oAd) ad = oAd;
        xp = Number((window.IV && window.IV.xpOku && window.IV.xpOku()) || localStorage.getItem("indieverse_xp") || 0) || 0;
        if (window.IV && typeof window.IV.seviyeBilgi === "function") {
          const sb = window.IV.seviyeBilgi(xp);
          if (sb && sb.ad) seviye = sb.ad;
        }
        rekor = Number(localStorage.getItem(REKOR_KEY) || 0) || 0;
        const fav = JSON.parse(localStorage.getItem("indieverse_istek") || "[]");
        const oylar = JSON.parse(localStorage.getItem("indieverse_oylar") || "{}");
        oyunSayisi = new Set((Array.isArray(fav) ? fav : []).concat(Object.keys(oylar || {}))).size;
      } catch {}
      return { ad, xp, seviye, oyunSayisi, rekor };
    }

    function kartCiz() {
      const b = bilgiTopla();
      const bg = new Image();
      const kose = new Image();
      let yuklu = 0;
      const ciz = function () {
        ctx.fillStyle = "#050b24";
        ctx.fillRect(0, 0, 1200, 630);
        if (bg.complete && bg.naturalWidth) {
          ctx.save();
          ctx.globalAlpha = 0.72;
          const sc = Math.max(1200 / bg.width, 630 / bg.height);
          ctx.drawImage(bg, 1200 - bg.width * sc + 160, (630 - bg.height * sc) / 2, bg.width * sc, bg.height * sc);
          ctx.restore();
        }
        const grad = ctx.createLinearGradient(0, 0, 900, 0);
        grad.addColorStop(0, "rgba(5,11,36,0.96)");
        grad.addColorStop(0.58, "rgba(5,11,36,0.82)");
        grad.addColorStop(1, "rgba(5,11,36,0.22)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1200, 630);

        if (kose.complete && kose.naturalWidth) {
          ctx.save();
          ctx.globalAlpha = 0.75;
          ctx.drawImage(kose, 14, 14, 190, 190);
          ctx.restore();
        }

        ctx.strokeStyle = "rgba(120,224,255,0.38)";
        ctx.lineWidth = 2;
        ctx.strokeRect(24, 24, 1152, 582);

        ctx.fillStyle = "#78e0ff";
        ctx.font = "600 20px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText("INDIEVERSE · OYUNCU KARTI", 76, 98);

        ctx.fillStyle = "#eef6ff";
        ctx.font = "700 58px 'Cinzel', Georgia, serif";
        ctx.fillText(b.ad, 76, 186);

        ctx.fillStyle = "#9ad8ff";
        ctx.font = "600 28px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText("Evrim Seviyesi: " + b.seviye, 76, 242);

        const stats = [
          { e: "TOPLAM XP", v: b.xp + " XP" },
          { e: "ETKİLEŞİMLİ OYUN", v: String(b.oyunSayisi) },
          { e: "MİNİ OYUN REKORU", v: String(b.rekor) }
        ];
        stats.forEach(function (st, i) {
          const x = 76 + i * 245;
          ctx.fillStyle = "rgba(13,28,68,0.78)";
          ctx.fillRect(x, 318, 222, 122);
          ctx.strokeStyle = "rgba(120,224,255,0.3)";
          ctx.strokeRect(x, 318, 222, 122);
          ctx.fillStyle = "#8cb4e0";
          ctx.font = "600 14px 'Plus Jakarta Sans', sans-serif";
          ctx.fillText(st.e, x + 22, 358);
          ctx.fillStyle = "#ffffff";
          ctx.font = "700 34px 'Plus Jakarta Sans', sans-serif";
          ctx.fillText(st.v, x + 22, 410);
        });

        ctx.fillStyle = "rgba(180,215,255,0.72)";
        ctx.font = "500 18px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText("Yeterince hızlı yüzerlerse ejderhaya dönüşen balıklar biliyorum.", 76, 540);
        ctx.fillStyle = "#78e0ff";
        ctx.fillText("639 Oyun · 27 Yerli Yapım · IndieVerse", 76, 572);
      };
      const tetik = function () { yuklu++; if (yuklu >= 2) ciz(); };
      bg.onload = tetik; bg.onerror = tetik; bg.src = "img/gece-ejderha.jpg";
      kose.onload = tetik; kose.onerror = tetik; kose.src = "";
      setTimeout(ciz, 400);
    }

    kartCiz();
    sec.querySelector("#kartIndirBtn").addEventListener("click", function () {
      const a = document.createElement("a");
      a.download = "indieverse-oyuncu-karti.png";
      a.href = canvas.toDataURL("image/png");
      a.click();
    });
  }

  /* ---- Ortak Tıklama Yöneticisi ---- */
  document.addEventListener("click", function (e) {
    const onz = e.target.closest && e.target.closest("[data-onizle-id]");
    if (onz) {
      e.preventDefault();
      hizliOnizleAc(onz.getAttribute("data-onizle-id"));
      return;
    }
    const krs = e.target.closest && e.target.closest("[data-karsilastir-id]");
    if (krs) {
      e.preventDefault();
      karsilastirToggle(krs.getAttribute("data-karsilastir-id"));
      return;
    }
  });

  function baslat() {
    headerDuzenle();
    mobilAltBarKur();
    yukariButonKur();
    kristalGorevKontrol();
    kristalGorevCiz();
    gununOyunuCiz();
    karsilastirDockCiz();
    katalogGelismisKur();
    oyuncuKartiKur();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", baslat);
  } else {
    baslat();
  }
})();


/* ================= IndieVerse v23: Instagram Tarzı Hızlı DM & Header Profil & Tür Şeridi ================= */
(function () {
  const DM_KEY = "indieverse_hizli_dm_v23";

  function dmOku() {
    try { return JSON.parse(localStorage.getItem(DM_KEY) || "{}") || {}; } catch { return {}; }
  }
  function dmYaz(d) {
    try { localStorage.setItem(DM_KEY, JSON.stringify(d)); } catch {}
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }
  function svg(d, s) {
    return '<svg width="'+(s||16)+'" height="'+(s||16)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
  }
  function kullaniciAdi() {
    try {
      const ad = window.IV && typeof window.IV.oturum === "function" ? window.IV.oturum() : null;
      return ad || "Misafir";
    } catch { return "Misafir"; }
  }

  let aktifKisi = "";

  function headerBirlestir() {
    const header = document.querySelector("header");
    if (!header) return;
    let sag = header.querySelector(".header-aksiyon");
    if (!sag) {
      sag = document.createElement("div");
      sag.className = "header-aksiyon";
      header.appendChild(sag);
    }
    // DM ikonu ekle
    if (!document.getElementById("dmAcBtn")) {
      const dmBtn = document.createElement("button");
      dmBtn.type = "button";
      dmBtn.id = "dmAcBtn";
      dmBtn.className = "header-ikon-btn";
      dmBtn.title = "Hızlı Mesajlar (DM)";
      dmBtn.setAttribute("aria-label", "Oyuncu mesajlarını aç");
      dmBtn.innerHTML = svg('<path d="M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z"/>', 16);
      dmBtn.addEventListener("click", function () { dmAc(""); });
      const ara = document.getElementById("araAcBtn");
      if (ara && ara.nextSibling) sag.insertBefore(dmBtn, ara.nextSibling);
      else sag.appendChild(dmBtn);
    }
    // Profil / Üye Ol linki ekle
    if (!document.getElementById("headerProfilLink")) {
      const oturumAd = window.IV && typeof window.IV.oturum === "function" ? window.IV.oturum() : null;
      const a = document.createElement("a");
      a.id = "headerProfilLink";
      a.className = "header-profil-btn";
      a.href = oturumAd ? "profil.html" : "uye.html";
      a.innerHTML = svg('<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/>', 15) +
        '<span>' + esc(oturumAd ? oturumAd : "Üye Ol") + '</span>';
      sag.appendChild(a);
    }
    // Kapsül içi sıralama: Ara -> DM -> Ses -> Ambiyans -> Erişilebilirlik -> Profil
    ["araAcBtn", "dmAcBtn", "navSesBtn", "navAmbiyansBtn"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el && el.parentElement !== sag) sag.appendChild(el);
    });
    const erisim = header.querySelector(".erisim-kap");
    if (erisim && erisim.parentElement !== sag) sag.appendChild(erisim);
    const prof = document.getElementById("headerProfilLink");
    if (prof) sag.appendChild(prof);
  }

  function dmPanelKur() {
    if (document.getElementById("hizliDmPanel")) return;
    const p = document.createElement("aside");
    p.id = "hizliDmPanel";
    p.className = "hizli-dm-panel";
    p.hidden = true;
    p.innerHTML =
      '<div class="dm-ust">' +
        '<div><b>Mesajlar (DM)</b><span>Oyuncularla anında iletişim</span></div>' +
        '<button type="button" class="iv22-kapat" id="dmKapatBtn" aria-label="DM panelini kapat">' + svg('<path d="M18 6L6 18M6 6l12 12"/>', 16) + '</button>' +
      '</div>' +
      '<div class="dm-yeni-kisi">' +
        '<input type="text" id="dmKisiInput" placeholder="Oyuncu adı yaz (ör: Zehra)..." maxlength="30">' +
        '<button type="button" id="dmKisiBaslatBtn">Başlat</button>' +
      '</div>' +
      '<div id="dmListe" class="dm-liste"></div>' +
      '<div id="dmSohbetAlan" class="dm-sohbet-alan" hidden>' +
        '<div class="dm-sohbet-baslik"><button type="button" id="dmGeriBtn">←</button><b id="dmHedefAd"></b></div>' +
        '<div id="dmMesajlar" class="dm-mesajlar"></div>' +
        '<form id="dmGonderForm" class="dm-gonder-form">' +
          '<input type="text" id="dmMesajInput" placeholder="Mesaj yaz..." maxlength="300" required>' +
          '<button type="submit">Gönder</button>' +
        '</form>' +
      '</div>';
    document.body.appendChild(p);
    p.querySelector("#dmKapatBtn").addEventListener("click", function () { p.hidden = true; });
    p.querySelector("#dmGeriBtn").addEventListener("click", function () {
      aktifKisi = "";
      dmCiz();
    });
    p.querySelector("#dmKisiBaslatBtn").addEventListener("click", function () {
      const ad = p.querySelector("#dmKisiInput").value.trim();
      if (!ad) return;
      p.querySelector("#dmKisiInput").value = "";
      dmAc(ad);
    });
    p.querySelector("#dmGonderForm").addEventListener("submit", function (e) {
      e.preventDefault();
      const inp = p.querySelector("#dmMesajInput");
      const metin = inp.value.trim();
      if (!metin || !aktifKisi) return;
      const d = dmOku();
      if (!Array.isArray(d[aktifKisi])) d[aktifKisi] = [];
      d[aktifKisi].push({ gonderen: kullaniciAdi(), metin: metin, saat: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) });
      dmYaz(d);
      inp.value = "";
      dmCiz();
    });
  }

  function dmCiz() {
    const p = document.getElementById("hizliDmPanel");
    if (!p) return;
    const d = dmOku();
    const kisiler = Object.keys(d);
    const listeEl = p.querySelector("#dmListe");
    const sohbetEl = p.querySelector("#dmSohbetAlan");
    if (aktifKisi) {
      listeEl.hidden = true;
      sohbetEl.hidden = false;
      p.querySelector("#dmHedefAd").textContent = aktifKisi;
      const ms = Array.isArray(d[aktifKisi]) ? d[aktifKisi] : [];
      const kap = p.querySelector("#dmMesajlar");
      if (!ms.length) {
        kap.innerHTML = '<div class="dm-bos">İlk mesajı sen göndererek sohbeti başlat.</div>';
      } else {
        kap.innerHTML = ms.map(function (m) {
          const ben = m.gonderen === kullaniciAdi();
          return '<div class="dm-balon ' + (ben ? "ben" : "diger") + '"><span>' + esc(m.metin) + '</span><small>' + esc(m.saat || "") + '</small></div>';
        }).join("");
        kap.scrollTop = kap.scrollHeight;
      }
    } else {
      sohbetEl.hidden = true;
      listeEl.hidden = false;
      if (!kisiler.length) {
        listeEl.innerHTML = '<div class="dm-bos">Henüz aktif sohbetin yok. Yukarıdan bir oyuncu adı yazarak veya Topluluk gönderilerindeki "DM" düğmesiyle hemen sohbet başlatabilirsin.</div>';
      } else {
        listeEl.innerHTML = kisiler.map(function (k) {
          const ms = d[k] || [];
          const son = ms[ms.length - 1];
          return '<button type="button" class="dm-kisi-satir" data-dm-hedef="' + esc(k) + '">' +
            '<b>' + esc(k) + '</b><span>' + esc(son ? son.metin : "Sohbeti aç") + '</span></button>';
        }).join("");
      }
    }
  }

  function dmAc(hedef) {
    dmPanelKur();
    const p = document.getElementById("hizliDmPanel");
    if (hedef) {
      aktifKisi = hedef;
      const d = dmOku();
      if (!Array.isArray(d[hedef])) { d[hedef] = []; dmYaz(d); }
    }
    p.hidden = false;
    dmCiz();
  }
  window.IVDmAc = dmAc;

  document.addEventListener("click", function (e) {
    const h = e.target.closest && e.target.closest("[data-dm-hedef]");
    if (h) {
      e.preventDefault();
      dmAc(h.getAttribute("data-dm-hedef"));
    }
  });

  // Katalog kartlarına şık tür renkli üst şerit + Steam linki
  function kartTurSeritEkle() { /* çift şerit kaldırıldı */ }

  function v23Baslat() {
    headerBirlestir();
    kartTurSeritEkle();
    const liste = document.getElementById("oyunListesi");
    if (liste) {
      new MutationObserver(kartTurSeritEkle).observe(liste, { childList: true });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", v23Baslat);
  else v23Baslat();
  setTimeout(headerBirlestir, 250);
})();


/* ================= IndieVerse v24: Üyeler Listesi, Hesap Değiştir & Çıkış ================= */
(function () {
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }
  function hesaplarOku() {
    try { return JSON.parse(localStorage.getItem("indieverse_hesaplar") || "[]") || []; } catch { return []; }
  }
  function oturumAdi() {
    try {
      const o = JSON.parse(localStorage.getItem("indieverse_oturum") || "null");
      return (o && o.kullanici) ? o.kullanici : null;
    } catch { return null; }
  }
  function renkUret(ad) {
    let h = 0;
    const s = String(ad || "U");
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
    return "hsl(" + h + ", 62%, 46%)";
  }

  function uyelerPanelKur() {
    const sayfa = (location.pathname || "").split("/").pop().toLowerCase();
    if (sayfa !== "profil.html" && sayfa !== "uye.html") return;
    if (document.getElementById("uyelerDegistirAlan")) return;

    const hedef = document.querySelector("main") || document.body;
    const sec = document.createElement("section");
    sec.id = "uyelerDegistirAlan";
    sec.className = "uyeler-degistir-bolum";

    function ciz() {
      const liste = hesaplarOku();
      const aktif = oturumAdi();
      const kartlar = liste.length ? liste.map(function (h) {
        const buBen = aktif && h.kullanici && h.kullanici.toLowerCase() === aktif.toLowerCase();
        const rolYazi = h.rol === "gelistirici" ? "Geliştirici" : "Oyuncu";
        let xp = 0;
        let sev = "Balık";
        try {
          if (window.IV && typeof window.IV.xpGetir === "function") xp = window.IV.xpGetir(h.kullanici) || 0;
          if (window.IV && typeof window.IV.seviyeBilgi === "function") {
            const sb = window.IV.seviyeBilgi(xp);
            if (sb && sb.ad) sev = sb.ad;
          }
        } catch {}
        return '<div class="uye-kart-v24 ' + (buBen ? "aktif" : "") + '">' +
          '<div class="uye-avatar-v24" style="background:' + renkUret(h.kullanici) + '">' + esc((h.kullanici || "?").charAt(0).toUpperCase()) + '</div>' +
          '<div class="uye-bilgi-v24">' +
            '<b>' + esc(h.kullanici) + (buBen ? ' <span class="sen-rozet">Şu An Aktif</span>' : '') + '</b>' +
            '<small>' + esc(rolYazi) + (h.eposta ? ' · ' + esc(h.eposta) : '') + ' · ' + esc(sev) + ' (' + xp + ' XP)</small>' +
          '</div>' +
          '<div class="uye-aksiyon-v24">' +
            (buBen
              ? '<button type="button" class="buton ikincil-buton kucuk-btn" data-hesap-cikis="1">Çıkış Yap</button>'
              : '<button type="button" class="buton kucuk-btn" data-hesap-gec="' + esc(h.kullanici) + '">Bu Hesaba Geç</button>' +
                '<button type="button" class="buton ikincil-buton kucuk-btn" data-dm-hedef="' + esc(h.kullanici) + '">DM</button>'
            ) +
          '</div>' +
        '</div>';
      }).join("") : '<div class="dm-bos">Bu tarayıcıda henüz kayıtlı üye bulunmuyor. Üye Ol formundan ilk hesabını oluşturabilirsin.</div>';

      sec.innerHTML =
        '<div class="oyuncu-karti-ust">' +
          '<div><h2>Kayıtlı Üyeler & Hesap Değiştir</h2>' +
          '<p>Bu bilgisayarda kayıtlı tüm hesapları burada görebilir, tek tıkla kendi hesabına geri dönebilir veya başka bir üyeye DM gönderebilirsin.</p></div>' +
          (aktif ? '<button type="button" class="buton ikincil-buton kucuk-btn" data-hesap-cikis="1">Oturumu Kapat</button>' : '') +
        '</div>' +
        '<div class="uye-liste-v24">' + kartlar + '</div>';
    }

    sec.addEventListener("click", function (e) {
      const gec = e.target.closest && e.target.closest("[data-hesap-gec]");
      if (gec) {
        const hedefAd = gec.getAttribute("data-hesap-gec");
        try {
          localStorage.setItem("indieverse_oturum", JSON.stringify({ kullanici: hedefAd, zaman: Date.now() }));
        } catch {}
        location.href = "profil.html";
        return;
      }
      const cikis = e.target.closest && e.target.closest("[data-hesap-cikis]");
      if (cikis) {
        try { localStorage.removeItem("indieverse_oturum"); } catch {}
        location.href = "uye.html";
      }
    });

    hedef.appendChild(sec);
    ciz();
    document.addEventListener("oturumDegisti", ciz);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", uyelerPanelKur);
  else uyelerPanelKur();
})();
