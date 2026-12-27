/* ================= IndieVerse v25 — Profilim, Profil Düzenleme, Raflar, Takip, Bildirimler & Üst Panel Motifleri ================= */
(function () {
  "use strict";

  const META_KEY = "indieverse_profil_meta_v25";
  const RAF_KEY = "indieverse_oyun_raflari_v25";
  const TAKIP_KEY = "indieverse_takip_v25";
  const BILDIRIM_KEY = "indieverse_bildirim_v25";
  const AKTIVITE_KEY = "indieverse_aktivite_v25";

  const AVATAR_SECENEKLER = [
    { ad: "Logo", url: "img/logo.png" },
    { ad: "Balık", url: "img/seviye-balik-128.png" },
    { ad: "Yumurta", url: "img/seviye-yumurta-128.png" },
    { ad: "Çatlak", url: "img/seviye-catlak-128.png" },
    { ad: "Yavru", url: "img/seviye-yavru-128.png" },
    { ad: "Bebek", url: "img/seviye-bebek-128.png" },
    { ad: "Ejderha", url: "img/seviye-ejderha1-128.png" },
    { ad: "Kadim", url: "img/seviye-ejderha2-128.png" },
    { ad: "Peri", url: "img/peri.png" }
  ];

  const BANNER_TEMALAR = [
    { kod: "gece", ad: "Gece Laciverti", css: "linear-gradient(135deg, #07143b 0%, #0d2b6b 55%, #164f8a 100%)" },
    { kod: "okyanus", ad: "Derin Okyanus", css: "linear-gradient(135deg, #041d2e 0%, #0a4160 55%, #157a94 100%)" },
    { kod: "yildiz", ad: "Yıldız Moru", css: "linear-gradient(135deg, #120c38 0%, #2d1f6e 55%, #4b3d9c 100%)" },
    { kod: "zumrut", ad: "Zümrüt Su", css: "linear-gradient(135deg, #062129 0%, #0e4a52 55%, #1b7f79 100%)" }
  ];

  const DURUMLAR = [
    "Çevrimiçi · Oyun Oynuyor",
    "Oyun Geliştiriyor",
    "Müsait · Sohbete Açık",
    "Sessiz Mod"
  ];

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function svg(d, s) {
    const sz = s || 16;
    return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }

  function oku(k, def) {
    try {
      const v = JSON.parse(localStorage.getItem(k) || "null");
      return v == null ? def : v;
    } catch { return def; }
  }
  function yaz(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  }

  function oturumAdi() {
    try {
      if (window.IV && typeof window.IV.oturum === "function") return window.IV.oturum();
      const o = JSON.parse(localStorage.getItem("indieverse_oturum") || "null");
      return (o && o.kullanici) ? o.kullanici : null;
    } catch { return null; }
  }

  function hesaplarOku() {
    return oku("indieverse_hesaplar", []);
  }

  function hesapBul(ad) {
    if (!ad) return null;
    const k = String(ad).toLowerCase();
    return hesaplarOku().find(function (h) { return h.kullanici && h.kullanici.toLowerCase() === k; }) || null;
  }

  function profilMetaAl(ad) {
    const tum = oku(META_KEY, {});
    const k = String(ad || "").toLowerCase();
    const h = hesapBul(ad) || {};
    const m = tum[k] || {};
    return {
      gorunenAd: m.gorunenAd || h.kullanici || ad || "Oyuncu",
      bio: m.bio || "",
      rol: m.rol || (h.rol === "gelistirici" ? "Geliştirici" : "Oyuncu"),
      favoriTur: m.favoriTur || "RPG & Macera",
      durum: m.durum || DURUMLAR[0],
      banner: m.banner || "gece",
      avatar: m.avatar || "",
      steam: m.steam || "",
      github: m.github || "",
      discord: m.discord || "",
      instagram: m.instagram || ""
    };
  }

  function profilMetaKaydet(ad, yeni) {
    if (!ad) return;
    const tum = oku(META_KEY, {});
    const k = String(ad).toLowerCase();
    tum[k] = Object.assign({}, tum[k] || {}, yeni);
    yaz(META_KEY, tum);
    // Ayrıca hesap rolünü güncelle
    const liste = hesaplarOku();
    const idx = liste.findIndex(function (h) { return h.kullanici && h.kullanici.toLowerCase() === k; });
    if (idx !== -1 && yeni.rol) {
      liste[idx].rol = yeni.rol.toLowerCase().indexOf("geli") !== -1 ? "gelistirici" : "oyuncu";
      yaz("indieverse_hesaplar", liste);
    }
    aktiviteEkle(ad, "Profil bilgilerini güncelledi");
    bildirimEkle("Profilin güncellendi", "Yeni avatarın ve profil bilgilerin kaydedildi.");
  }

  function avatarHtml(ad, boyut, sinif) {
    const m = profilMetaAl(ad);
    const sz = boyut || 40;
    if (m.avatar) {
      return '<img class="iv25-avatar-img ' + (sinif || "") + '" src="' + esc(m.avatar) + '" alt="' + esc(m.gorunenAd) + '" style="width:' + sz + 'px;height:' + sz + 'px;">';
    }
    let h = 0;
    const s = String(m.gorunenAd || ad || "U");
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
    return '<span class="iv25-avatar-harf ' + (sinif || "") + '" style="width:' + sz + 'px;height:' + sz + 'px;background:hsl(' + h + ',62%,44%);font-size:' + Math.round(sz * 0.44) + 'px;">' + esc(s.charAt(0).toUpperCase()) + '</span>';
  }

  function xpSeviyeAl(ad) {
    let xp = 0;
    let seviye = "Balık";
    try {
      if (window.IV && typeof window.IV.xpGetir === "function") xp = window.IV.xpGetir(ad) || 0;
      else if (window.IV && typeof window.IV.xpOku === "function") xp = window.IV.xpOku() || 0;
      if (window.IV && typeof window.IV.seviyeBilgi === "function") {
        const sb = window.IV.seviyeBilgi(xp);
        if (sb && sb.ad) seviye = sb.ad;
      }
    } catch {}
    return { xp: xp, seviye: seviye };
  }

  /* ---- Bildirim Sistemi ---- */
  function bildirimlerAl() {
    return oku(BILDIRIM_KEY, []);
  }
  function bildirimEkle(baslik, detay) {
    const list = bildirimlerAl();
    list.unshift({
      id: Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      baslik: baslik,
      detay: detay || "",
      saat: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
      okundu: false
    });
    yaz(BILDIRIM_KEY, list.slice(0, 25));
    bildirimRozetGuncelle();
  }
  function bildirimRozetGuncelle() {
    const rozet = document.getElementById("bildirimSayiRozet");
    if (!rozet) return;
    const okunmamis = bildirimlerAl().filter(function (b) { return !b.okundu; }).length;
    rozet.textContent = String(okunmamis);
    rozet.hidden = okunmamis === 0;
  }

  /* ---- Aktivite Zaman Çizelgesi ---- */
  function aktiviteAl(ad) {
    const tum = oku(AKTIVITE_KEY, {});
    return tum[String(ad || "").toLowerCase()] || [];
  }
  function aktiviteEkle(ad, metin) {
    if (!ad) return;
    const tum = oku(AKTIVITE_KEY, {});
    const k = String(ad).toLowerCase();
    const list = tum[k] || [];
    list.unshift({
      metin: metin,
      tarih: new Date().toLocaleDateString("tr-TR", { day: "2-digit", month: "short" }) + " · " + new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })
    });
    tum[k] = list.slice(0, 20);
    yaz(AKTIVITE_KEY, tum);
  }

  /* ---- Takip Sistemi ---- */
  function takipVeri() {
    return oku(TAKIP_KEY, {});
  }
  function takipEdiyorMu(ben, hedef) {
    if (!ben || !hedef) return false;
    const d = takipVeri();
    const list = d[ben.toLowerCase()] || [];
    return list.indexOf(hedef.toLowerCase()) !== -1;
  }
  function takipSayilari(ad) {
    const d = takipVeri();
    const k = String(ad || "").toLowerCase();
    const takipEdilen = (d[k] || []).length;
    let takipci = 0;
    Object.keys(d).forEach(function (u) {
      if (Array.isArray(d[u]) && d[u].indexOf(k) !== -1) takipci++;
    });
    return { takipci: takipci, takipEdilen: takipEdilen };
  }
  function takipToggle(hedef) {
    const ben = oturumAdi();
    if (!ben) {
      location.href = "uye.html";
      return false;
    }
    if (ben.toLowerCase() === hedef.toLowerCase()) return false;
    const d = takipVeri();
    const kb = ben.toLowerCase();
    const kh = hedef.toLowerCase();
    const list = Array.isArray(d[kb]) ? d[kb] : [];
    const varMi = list.indexOf(kh) !== -1;
    if (varMi) {
      d[kb] = list.filter(function (x) { return x !== kh; });
      aktiviteEkle(ben, hedef + " takibini bıraktı");
    } else {
      list.push(kh);
      d[kb] = list;
      aktiviteEkle(ben, hedef + " adlı üyeyi takip etmeye başladı");
      bildirimEkle("Yeni takip", hedef + " adlı üyeyi takip ediyorsun.");
    }
    yaz(TAKIP_KEY, d);
    return !varMi;
  }

  /* ---- 3 Raflı Oyun Kütüphanesi ---- */
  function raflarAl(ad) {
    const tum = oku(RAF_KEY, {});
    const k = String(ad || "").toLowerCase();
    const r = tum[k] || { oynuyorum: [], bitirdim: [], oynayacagim: [] };
    return {
      oynuyorum: Array.isArray(r.oynuyorum) ? r.oynuyorum : [],
      bitirdim: Array.isArray(r.bitirdim) ? r.bitirdim : [],
      oynayacagim: Array.isArray(r.oynayacagim) ? r.oynayacagim : []
    };
  }
  function rafKaydet(ad, rafKod, oyunId) {
    if (!ad || !oyunId) return;
    const tum = oku(RAF_KEY, {});
    const k = String(ad).toLowerCase();
    const r = raflarAl(ad);
    const sid = String(oyunId);
    // Diğer raflardan çıkar
    r.oynuyorum = r.oynuyorum.filter(function (x) { return x !== sid; });
    r.bitirdim = r.bitirdim.filter(function (x) { return x !== sid; });
    r.oynayacagim = r.oynayacagim.filter(function (x) { return x !== sid; });
    if (rafKod && r[rafKod]) {
      r[rafKod].unshift(sid);
      const o = (window.IVKatalog || []).find(function (x) { return String(x.id) === sid; });
      const etiket = rafKod === "oynuyorum" ? "Şu An Oynuyorum" : (rafKod === "bitirdim" ? "Bitirdiklerim" : "Oynayacaklarım");
      aktiviteEkle(ad, (o ? o.ad : "Bir oyun") + " → " + etiket + " rafına eklendi");
      bildirimEkle("Oyun rafına eklendi", (o ? o.ad : "Oyun") + " (" + etiket + ")");
    }
    tum[k] = r;
    yaz(RAF_KEY, tum);
  }
  function oyununRafi(ad, oyunId) {
    const r = raflarAl(ad);
    const sid = String(oyunId);
    if (r.oynuyorum.indexOf(sid) !== -1) return "oynuyorum";
    if (r.bitirdim.indexOf(sid) !== -1) return "bitirdim";
    if (r.oynayacagim.indexOf(sid) !== -1) return "oynayacagim";
    return "";
  }

  /* ---- 1) Üst Panel Motifleri, Büyük Logo Alt Başlığı, Bildirim Çanı & Profilim Butonu ---- */
  function ustPanelSusle() {
    const header = document.querySelector("header");
    if (!header) return;

    // Marka alt başlığı ekle (desktopta zarif görünür)
    const marka = header.querySelector(".marka");
    if (marka && !marka.querySelector(".marka-metin-kap")) {
      const h1 = marka.querySelector("h1");
      if (h1) {
        const kap = document.createElement("div");
        kap.className = "marka-metin-kap";
        h1.parentNode.insertBefore(kap, h1);
        kap.appendChild(h1);
        const alt = document.createElement("span");
        alt.className = "marka-alt";
        alt.textContent = "BAĞIMSIZ OYUN EVRENİ";
        kap.appendChild(alt);
      }
    }

    // Orta menü kapsülünün sağına ve soluna zarif göksel motif ekle
    const nav = header.querySelector("nav");
    const ul = nav && nav.querySelector("ul");
    if (nav && ul && !nav.querySelector(".nav-motif")) {
      const sol = document.createElement("span");
      sol.className = "nav-motif nav-motif-sol";
      sol.setAttribute("aria-hidden", "true");
      sol.innerHTML = '<svg width="26" height="14" viewBox="0 0 26 14" fill="none"><path d="M1 7h12" stroke="currentColor" stroke-width="1.2" opacity="0.55"/><path d="M19 1.5L24.5 7 19 12.5 13.5 7 19 1.5z" stroke="currentColor" stroke-width="1.2" fill="currentColor" fill-opacity="0.22"/></svg>';
      const sag = document.createElement("span");
      sag.className = "nav-motif nav-motif-sag";
      sag.setAttribute("aria-hidden", "true");
      sag.innerHTML = '<svg width="26" height="14" viewBox="0 0 26 14" fill="none"><path d="M7 1.5L12.5 7 7 12.5 1.5 7 7 1.5z" stroke="currentColor" stroke-width="1.2" fill="currentColor" fill-opacity="0.22"/><path d="M13 7h12" stroke="currentColor" stroke-width="1.2" opacity="0.55"/></svg>';
      nav.insertBefore(sol, ul);
      nav.appendChild(sag);
    }

    // Bildirim çanı ekle
    const sagKap = header.querySelector(".header-aksiyon");
    if (sagKap && !document.getElementById("bildirimBtn")) {
      const bKap = document.createElement("div");
      bKap.className = "bildirim-kap";
      bKap.innerHTML =
        '<button type="button" id="bildirimBtn" class="header-ikon-btn bildirim-btn" title="Bildirimler" aria-label="Bildirimler">' +
          svg('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>', 16) +
          '<span id="bildirimSayiRozet" class="bildirim-rozet" hidden>0</span>' +
        '</button>' +
        '<div id="bildirimDropdown" class="bildirim-dropdown" hidden>' +
          '<div class="bildirim-ust"><b>Bildirimler</b><button type="button" id="bildirimOkunduBtn">Tümünü okundu yap</button></div>' +
          '<div id="bildirimListe" class="bildirim-liste"></div>' +
        '</div>';
      const profLink = document.getElementById("headerProfilLink");
      if (profLink) sagKap.insertBefore(bKap, profLink);
      else sagKap.appendChild(bKap);

      const btn = bKap.querySelector("#bildirimBtn");
      const dd = bKap.querySelector("#bildirimDropdown");
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        dd.hidden = !dd.hidden;
        if (!dd.hidden) bildirimListeCiz();
      });
      bKap.querySelector("#bildirimOkunduBtn").addEventListener("click", function () {
        const list = bildirimlerAl().map(function (x) { x.okundu = true; return x; });
        yaz(BILDIRIM_KEY, list);
        bildirimRozetGuncelle();
        bildirimListeCiz();
      });
      document.addEventListener("click", function (e) {
        if (!bKap.contains(e.target)) dd.hidden = true;
      });
      bildirimRozetGuncelle();
    }

    // Header Profilim butonunu avatar + "Profilim" ile güncelle
    headerProfilGuncelle();
  }

  function bildirimListeCiz() {
    const kap = document.getElementById("bildirimListe");
    if (!kap) return;
    const list = bildirimlerAl();
    if (!list.length) {
      kap.innerHTML = '<div class="dm-bos">Henüz bildirim yok. Profilini düzenlediğinde, bir oyunu rafına eklediğinde veya birini takip ettiğinde burada görünür.</div>';
      return;
    }
    kap.innerHTML = list.map(function (b) {
      return '<div class="bildirim-satir ' + (b.okundu ? "" : "yeni") + '">' +
        '<b>' + esc(b.baslik) + '</b>' +
        (b.detay ? '<p>' + esc(b.detay) + '</p>' : '') +
        '<small>' + esc(b.saat || "") + '</small>' +
      '</div>';
    }).join("");
  }

  function headerProfilGuncelle() {
    const a = document.getElementById("headerProfilLink");
    if (!a) return;
    const ben = oturumAdi();
    if (ben) {
      a.href = "profil.html";
      a.title = "Profilim (" + ben + ")";
      a.innerHTML = avatarHtml(ben, 24, "header-mini-avatar") + '<span>Profilim</span>';
    } else {
      a.href = "uye.html";
      a.title = "Giriş Yap veya Üye Ol";
      a.innerHTML = svg('<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/>', 15) + '<span>Üye Ol</span>';
    }
  }

  /* ---- 2) Gelişmiş "Profilim" Vitrin Kartı & Profil Düzenleme Modalı (profil.html) ---- */
  function profilimSayfasiKur() {
    const sayfa = (location.pathname || "").split("/").pop().toLowerCase();
    if (sayfa !== "profil.html") return;
    const ben = oturumAdi();
    if (!ben) return;

    const main = document.querySelector("main");
    if (!main) return;

    // A) Profilim Vitrin Kartı (en üstte, banner'dan sonra)
    let vitrin = document.getElementById("profilimVitrinBolum");
    if (!vitrin) {
      vitrin = document.createElement("section");
      vitrin.id = "profilimVitrinBolum";
      vitrin.className = "profilim-vitrin";
      const ilkSec = main.querySelector("section");
      if (ilkSec) main.insertBefore(vitrin, ilkSec);
      else main.appendChild(vitrin);
    }

    function vitrinCiz() {
      const m = profilMetaAl(ben);
      const xs = xpSeviyeAl(ben);
      const tk = takipSayilari(ben);
      const rf = raflarAl(ben);
      const toplamRaf = rf.oynuyorum.length + rf.bitirdim.length + rf.oynayacagim.length;
      const tema = BANNER_TEMALAR.find(function (t) { return t.kod === m.banner; }) || BANNER_TEMALAR[0];

      const sosyaller = [
        m.steam ? '<span class="sosyal-chip">Steam: ' + esc(m.steam) + '</span>' : '',
        m.github ? '<a class="sosyal-chip" href="https://github.com/' + encodeURIComponent(m.github.replace(/^@/, "")) + '" target="_blank" rel="noopener">GitHub: ' + esc(m.github) + '</a>' : '',
        m.discord ? '<span class="sosyal-chip">Discord: ' + esc(m.discord) + '</span>' : '',
        m.instagram ? '<a class="sosyal-chip" href="https://instagram.com/' + encodeURIComponent(m.instagram.replace(/^@/, "")) + '" target="_blank" rel="noopener">Instagram: ' + esc(m.instagram) + '</a>' : ''
      ].filter(Boolean).join("");

      vitrin.innerHTML =
        '<div class="profilim-kapak" style="background:' + tema.css + ';">' +
          '<span class="profilim-durum-pill">' + esc(m.durum) + '</span>' +
          '<button type="button" class="buton kucuk-btn" id="profilDuzenleAcBtn">' + svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>', 14) + ' Profili Düzenle</button>' +
        '</div>' +
        '<div class="profilim-govde">' +
          '<div class="profilim-avatar-sar">' + avatarHtml(ben, 92, "profilim-buyuk-avatar") + '</div>' +
          '<div class="profilim-bilgi">' +
            '<div class="profilim-baslik-satir">' +
              '<h2>' + esc(m.gorunenAd) + '</h2>' +
              '<span class="profilim-handle">@' + esc(ben) + '</span>' +
              '<span class="profilim-rol-rozet">' + esc(m.rol) + '</span>' +
              '<span class="profilim-seviye-rozet">' + esc(xs.seviye) + ' · ' + xs.xp + ' XP</span>' +
            '</div>' +
            '<p class="profilim-bio">' + esc(m.bio || "Henüz biyografi eklemedin. 'Profili Düzenle' butonuna tıklayarak kendini tanıtabilir, avatarını ve sosyal hesaplarını ekleyebilirsin.") + '</p>' +
            '<div class="profilim-meta-satir">' +
              '<span>Favori Tür: <b>' + esc(m.favoriTur) + '</b></span>' +
              '<span>Takipçi: <b>' + tk.takipci + '</b></span>' +
              '<span>Takip Edilen: <b>' + tk.takipEdilen + '</b></span>' +
              '<span>Oyun Rafı: <b>' + toplamRaf + '</b></span>' +
            '</div>' +
            (sosyaller ? '<div class="profilim-sosyal">' + sosyaller + '</div>' : '') +
          '</div>' +
        '</div>';

      vitrin.querySelector("#profilDuzenleAcBtn").addEventListener("click", function () {
        profilDuzenleModalAc(ben, function () {
          vitrinCiz();
          headerProfilGuncelle();
          aktiviteBolumCiz();
          uyeListesiZenginlestir();
        });
      });
    }
    vitrinCiz();

    // B) 3 Raflı Oyun Kütüphanesi (Oyun Raflarım)
    let rafBolum = document.getElementById("oyunRaflariBolum");
    if (!rafBolum) {
      rafBolum = document.createElement("section");
      rafBolum.id = "oyunRaflariBolum";
      rafBolum.className = "oyuncu-karti-bolum";
      vitrin.insertAdjacentElement("afterend", rafBolum);
    }
    let aktifRaf = "oynuyorum";
    function rafBolumCiz() {
      const r = raflarAl(ben);
      const katalog = window.IVKatalog || [];
      const seciliIds = r[aktifRaf] || [];
      const oyunlar = seciliIds.map(function (id) {
        return katalog.find(function (x) { return String(x.id) === String(id); });
      }).filter(Boolean);

      rafBolum.innerHTML =
        '<div class="oyuncu-karti-ust">' +
          '<div><h2>Oyun Raflarım</h2><p>Oynadığın, bitirdiğin ve sırada bekleyen oyunları tek yerde düzenle.</p></div>' +
          '<div class="raf-ekle-kutu">' +
            '<input type="text" id="rafOyunAra" list="rafOyunDatalist" placeholder="639 oyundan rafa ekle...">' +
            '<datalist id="rafOyunDatalist">' + katalog.slice(0, 650).map(function (o) { return '<option value="' + esc(o.ad) + '">'; }).join("") + '</datalist>' +
            '<button type="button" class="buton kucuk-btn" id="rafHizliEkleBtn">+ Ekle</button>' +
          '</div>' +
        '</div>' +
        '<div class="raf-sekmeler">' +
          '<button type="button" class="' + (aktifRaf === "oynuyorum" ? "aktif" : "") + '" data-raf-sekme="oynuyorum">Şu An Oynuyorum <span>' + r.oynuyorum.length + '</span></button>' +
          '<button type="button" class="' + (aktifRaf === "bitirdim" ? "aktif" : "") + '" data-raf-sekme="bitirdim">Bitirdiklerim <span>' + r.bitirdim.length + '</span></button>' +
          '<button type="button" class="' + (aktifRaf === "oynayacagim" ? "aktif" : "") + '" data-raf-sekme="oynayacagim">Oynayacaklarım <span>' + r.oynayacagim.length + '</span></button>' +
        '</div>' +
        '<div class="raf-izgara">' +
          (oyunlar.length ? oyunlar.map(function (o) {
            return '<div class="raf-kart">' +
              '<div><b>' + esc(o.ad) + '</b><small>' + esc(o.studyo || "Bağımsız") + ' · ' + esc(o.tur || "") + '</small></div>' +
              '<div class="raf-kart-aksiyon">' +
                '<a href="oyun.html?id=' + encodeURIComponent(o.id) + '">Detay</a>' +
                '<button type="button" data-raf-kaldir="' + esc(o.id) + '">Çıkar</button>' +
              '</div>' +
            '</div>';
          }).join("") : '<div class="dm-bos">Bu rafta henüz oyun yok. Yukarıdan oyun adı yazarak veya Keşfet sayfasındaki Hızlı Önizleme üzerinden hemen ekleyebilirsin.</div>') +
        '</div>';

      rafBolum.querySelectorAll("[data-raf-sekme]").forEach(function (b) {
        b.addEventListener("click", function () {
          aktifRaf = b.getAttribute("data-raf-sekme");
          rafBolumCiz();
        });
      });
      rafBolum.querySelector("#rafHizliEkleBtn").addEventListener("click", function () {
        const ad = rafBolum.querySelector("#rafOyunAra").value.trim().toLowerCase();
        const bulunan = katalog.find(function (x) { return x.ad.toLowerCase() === ad; }) || katalog.find(function (x) { return x.ad.toLowerCase().indexOf(ad) !== -1; });
        if (!bulunan) return;
        rafKaydet(ben, aktifRaf, bulunan.id);
        rafBolumCiz();
        vitrinCiz();
        aktiviteBolumCiz();
      });
      rafBolum.querySelectorAll("[data-raf-kaldir]").forEach(function (b) {
        b.addEventListener("click", function () {
          rafKaydet(ben, "", b.getAttribute("data-raf-kaldir"));
          rafBolumCiz();
          vitrinCiz();
        });
      });
    }
    rafBolumCiz();

    // C) Son Aktivitelerim Zaman Çizelgesi
    let aktBolum = document.getElementById("sonAktivitelerBolum");
    if (!aktBolum) {
      aktBolum = document.createElement("section");
      aktBolum.id = "sonAktivitelerBolum";
      aktBolum.className = "oyuncu-karti-bolum";
      rafBolum.insertAdjacentElement("afterend", aktBolum);
    }
    function aktiviteBolumCiz() {
      const list = aktiviteAl(ben);
      aktBolum.innerHTML =
        '<div class="oyuncu-karti-ust"><div><h2>Son Aktivitelerim</h2><p>Gerçek etkileşimlerinin kronolojik özeti</p></div></div>' +
        (list.length ? '<div class="aktivite-cizelge">' + list.slice(0, 8).map(function (a) {
          return '<div class="aktivite-satir"><span class="aktivite-nokta"></span><div><b>' + esc(a.metin) + '</b><small>' + esc(a.tarih) + '</small></div></div>';
        }).join("") + '</div>' : '<div class="dm-bos">Henüz kayıtlı aktiviten yok. Profilini düzenlediğinde, bir oyunu rafına eklediğinde veya bir üyeyi takip ettiğinde burada listelenir.</div>');
    }
    aktiviteBolumCiz();
  }

  /* ---- Profil Düzenleme Modalı (Fotoğraf Yükleme + Avatar Seçici + Sosyal Linkler) ---- */
  function profilDuzenleModalAc(ad, onSave) {
    let modal = document.getElementById("profilDuzenleModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "profilDuzenleModal";
      modal.className = "iv22-modal";
      document.body.appendChild(modal);
      modal.addEventListener("click", function (e) {
        if (e.target === modal) { modal.hidden = true; document.body.classList.remove("modal-acik"); }
      });
    }
    const m = profilMetaAl(ad);
    let seciliAvatar = m.avatar || "";
    let seciliBanner = m.banner || "gece";

    modal.innerHTML =
      '<div class="iv22-modal-kutu duzenle-kutu" role="dialog" aria-modal="true" aria-label="Profili düzenle">' +
        '<div class="onizle-ust"><h3>Profili Düzenle</h3><button type="button" class="iv22-kapat" id="duzKapat">' + svg('<path d="M18 6L6 18M6 6l12 12"/>', 17) + '</button></div>' +
        '<form id="profilDuzenleForm" class="duzenle-form">' +
          '<div class="duzenle-avatar-alan">' +
            '<div id="duzAvatarOnizle">' + avatarHtml(ad, 68, "profilim-buyuk-avatar") + '</div>' +
            '<div class="duz-avatar-sag">' +
              '<label class="buton ikincil-buton kucuk-btn" style="cursor:pointer;">Fotoğraf Yükle <input type="file" id="duzFotoInput" accept="image/*" hidden></label>' +
              '<button type="button" class="dock-temizle" id="duzAvatarTemizle">Harf Avatarına Dön</button>' +
              '<div class="avatar-secici-izgara">' +
                AVATAR_SECENEKLER.map(function (av) {
                  return '<button type="button" class="avatar-sec-btn ' + (seciliAvatar === av.url ? "aktif" : "") + '" data-av-url="' + esc(av.url) + '" title="' + esc(av.ad) + '"><img src="' + esc(av.url) + '" alt="' + esc(av.ad) + '"></button>';
                }).join("") +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="duzenle-iki-kolon">' +
            '<label><span>Görünen Ad</span><input type="text" id="duzAd" value="' + esc(m.gorunenAd) + '" maxlength="32" required></label>' +
            '<label><span>Durum</span><select id="duzDurum">' + DURUMLAR.map(function (d) { return '<option value="' + esc(d) + '" ' + (m.durum === d ? "selected" : "") + '>' + esc(d) + '</option>'; }).join("") + '</select></label>' +
          '</div>' +
          '<div class="duzenle-iki-kolon">' +
            '<label><span>Rol</span><select id="duzRol"><option value="Oyuncu" ' + (m.rol === "Oyuncu" ? "selected" : "") + '>Oyuncu</option><option value="Geliştirici" ' + (m.rol === "Geliştirici" ? "selected" : "") + '>Geliştirici</option></select></label>' +
            '<label><span>Favori Oyun Türü</span><input type="text" id="duzTur" value="' + esc(m.favoriTur) + '" maxlength="36" placeholder="Örn: RPG, Korku, Platform"></label>' +
          '</div>' +
          '<label><span>Kısa Biyografi</span><textarea id="duzBio" rows="3" maxlength="220" placeholder="Hangi oyunları seviyorsun, neler geliştiriyorsun?">' + esc(m.bio) + '</textarea></label>' +
          '<div class="duz-banner-sec"><span>Kapak Rengi</span><div class="banner-renkler">' +
            BANNER_TEMALAR.map(function (t) {
              return '<button type="button" class="banner-renk-btn ' + (seciliBanner === t.kod ? "aktif" : "") + '" data-banner-kod="' + t.kod + '" style="background:' + t.css + ';">' + esc(t.ad) + '</button>';
            }).join("") +
          '</div></div>' +
          '<div class="duzenle-iki-kolon">' +
            '<label><span>Steam</span><input type="text" id="duzSteam" value="' + esc(m.steam) + '" maxlength="40" placeholder="kullaniciadi"></label>' +
            '<label><span>GitHub</span><input type="text" id="duzGithub" value="' + esc(m.github) + '" maxlength="40" placeholder="kullaniciadi"></label>' +
            '<label><span>Discord</span><input type="text" id="duzDiscord" value="' + esc(m.discord) + '" maxlength="40" placeholder="kullaniciadi"></label>' +
            '<label><span>Instagram</span><input type="text" id="duzInsta" value="' + esc(m.instagram) + '" maxlength="40" placeholder="@kullaniciadi"></label>' +
          '</div>' +
          '<div class="onizle-aksiyon"><button type="submit" class="buton">Değişiklikleri Kaydet</button><button type="button" class="buton ikincil-buton" id="duzIptal">Vazgeç</button></div>' +
        '</form>' +
      '</div>';

    modal.hidden = false;
    document.body.classList.add("modal-acik");

    const kapat = function () { modal.hidden = true; document.body.classList.remove("modal-acik"); };
    modal.querySelector("#duzKapat").addEventListener("click", kapat);
    modal.querySelector("#duzIptal").addEventListener("click", kapat);

    const onizleGuncelle = function () {
      const box = modal.querySelector("#duzAvatarOnizle");
      if (seciliAvatar) box.innerHTML = '<img class="iv25-avatar-img profilim-buyuk-avatar" src="' + esc(seciliAvatar) + '" style="width:68px;height:68px;">';
      else box.innerHTML = avatarHtml(ad, 68, "profilim-buyuk-avatar");
    };

    modal.querySelectorAll("[data-av-url]").forEach(function (b) {
      b.addEventListener("click", function () {
        seciliAvatar = b.getAttribute("data-av-url");
        modal.querySelectorAll("[data-av-url]").forEach(function (x) { x.classList.toggle("aktif", x === b); });
        onizleGuncelle();
      });
    });
    modal.querySelector("#duzAvatarTemizle").addEventListener("click", function () {
      seciliAvatar = "";
      modal.querySelectorAll("[data-av-url]").forEach(function (x) { x.classList.remove("aktif"); });
      onizleGuncelle();
    });
    modal.querySelector("#duzFotoInput").addEventListener("change", function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
          const c = document.createElement("canvas");
          c.width = 220; c.height = 220;
          const ctx = c.getContext("2d");
          const s = Math.min(img.width, img.height);
          ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 220, 220);
          seciliAvatar = c.toDataURL("image/jpeg", 0.82);
          onizleGuncelle();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
    modal.querySelectorAll("[data-banner-kod]").forEach(function (b) {
      b.addEventListener("click", function () {
        seciliBanner = b.getAttribute("data-banner-kod");
        modal.querySelectorAll("[data-banner-kod]").forEach(function (x) { x.classList.toggle("aktif", x === b); });
      });
    });

    modal.querySelector("#profilDuzenleForm").addEventListener("submit", function (e) {
      e.preventDefault();
      profilMetaKaydet(ad, {
        gorunenAd: modal.querySelector("#duzAd").value.trim() || ad,
        durum: modal.querySelector("#duzDurum").value,
        rol: modal.querySelector("#duzRol").value,
        favoriTur: modal.querySelector("#duzTur").value.trim() || "RPG & Macera",
        bio: modal.querySelector("#duzBio").value.trim(),
        banner: seciliBanner,
        avatar: seciliAvatar,
        steam: modal.querySelector("#duzSteam").value.trim(),
        github: modal.querySelector("#duzGithub").value.trim(),
        discord: modal.querySelector("#duzDiscord").value.trim(),
        instagram: modal.querySelector("#duzInsta").value.trim()
      });
      kapat();
      if (typeof onSave === "function") onSave();
    });
  }

  /* ---- 3) Başkalarının Profilini Görüntüleme (Public Profile Modal) ---- */
  function publicProfilAc(hedefAd) {
    let modal = document.getElementById("publicProfilModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "publicProfilModal";
      modal.className = "iv22-modal";
      document.body.appendChild(modal);
      modal.addEventListener("click", function (e) {
        if (e.target === modal) { modal.hidden = true; document.body.classList.remove("modal-acik"); }
      });
    }
    const ben = oturumAdi();
    const ciz = function () {
      const m = profilMetaAl(hedefAd);
      const xs = xpSeviyeAl(hedefAd);
      const tk = takipSayilari(hedefAd);
      const rf = raflarAl(hedefAd);
      const benMi = ben && ben.toLowerCase() === hedefAd.toLowerCase();
      const takipli = takipEdiyorMu(ben, hedefAd);
      const tema = BANNER_TEMALAR.find(function (t) { return t.kod === m.banner; }) || BANNER_TEMALAR[0];

      modal.innerHTML =
        '<div class="iv22-modal-kutu public-kutu" role="dialog" aria-modal="true" aria-label="Üye profili">' +
          '<div class="profilim-kapak" style="background:' + tema.css + ';border-radius:14px 14px 0 0;">' +
            '<span class="profilim-durum-pill">' + esc(m.durum) + '</span>' +
            '<button type="button" class="iv22-kapat" id="pubKapat">' + svg('<path d="M18 6L6 18M6 6l12 12"/>', 16) + '</button>' +
          '</div>' +
          '<div class="public-govde">' +
            '<div class="public-ust-satir">' +
              avatarHtml(hedefAd, 72, "profilim-buyuk-avatar") +
              '<div><h3>' + esc(m.gorunenAd) + '</h3><small>@' + esc(hedefAd) + ' · ' + esc(m.rol) + ' · ' + esc(xs.seviye) + ' (' + xs.xp + ' XP)</small></div>' +
            '</div>' +
            '<p class="profilim-bio">' + esc(m.bio || "Bu üye henüz biyografi eklemedi.") + '</p>' +
            '<div class="profilim-meta-satir">' +
              '<span>Favori Tür: <b>' + esc(m.favoriTur) + '</b></span>' +
              '<span>Takipçi: <b>' + tk.takipci + '</b></span>' +
              '<span>Oynuyor: <b>' + rf.oynuyorum.length + '</b></span>' +
              '<span>Bitirdi: <b>' + rf.bitirdim.length + '</b></span>' +
            '</div>' +
            (!benMi ? '<div class="onizle-aksiyon">' +
              '<button type="button" class="buton ' + (takipli ? "ikincil-buton" : "") + '" id="pubTakipBtn">' + (takipli ? "Takiptesin ✓" : "+ Takip Et") + '</button>' +
              '<button type="button" class="buton ikincil-buton" data-dm-hedef="' + esc(hedefAd) + '">DM Gönder</button>' +
            '</div>' : '<div class="onizle-aksiyon"><a class="buton" href="profil.html">Profilime Git</a></div>') +
          '</div>' +
        '</div>';

      modal.querySelector("#pubKapat").addEventListener("click", function () {
        modal.hidden = true; document.body.classList.remove("modal-acik");
      });
      const tb = modal.querySelector("#pubTakipBtn");
      if (tb) {
        tb.addEventListener("click", function () {
          takipToggle(hedefAd);
          ciz();
          uyeListesiZenginlestir();
        });
      }
    };
    ciz();
    modal.hidden = false;
    document.body.classList.add("modal-acik");
  }
  window.IVPublicProfilAc = publicProfilAc;

  /* ---- 4) Üyeler Listesine "Profili Gör" + "Takip Et" + Gerçek Avatar Ekle ---- */
  function uyeListesiZenginlestir() {
    const alan = document.getElementById("uyelerDegistirAlan");
    if (!alan) return;
    const ben = oturumAdi();
    alan.querySelectorAll(".uye-kart-v24").forEach(function (kart) {
      const gecBtn = kart.querySelector("[data-hesap-gec]");
      const adB = kart.querySelector(".uye-bilgi-v24 b");
      const ad = gecBtn ? gecBtn.getAttribute("data-hesap-gec") : (adB ? adB.childNodes[0].textContent.trim() : "");
      if (!ad) return;
      const avEl = kart.querySelector(".uye-avatar-v24");
      const m = profilMetaAl(ad);
      if (avEl && m.avatar) {
        avEl.innerHTML = '<img src="' + esc(m.avatar) + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">';
      }
      const aks = kart.querySelector(".uye-aksiyon-v24");
      if (aks && !aks.querySelector("[data-profil-gor]")) {
        const pBtn = document.createElement("button");
        pBtn.type = "button";
        pBtn.className = "buton ikincil-buton kucuk-btn";
        pBtn.setAttribute("data-profil-gor", ad);
        pBtn.textContent = "Profili Gör";
        aks.insertBefore(pBtn, aks.firstChild);
      }
      if (aks && ben && ben.toLowerCase() !== ad.toLowerCase()) {
        let tBtn = aks.querySelector("[data-takip-hedef]");
        if (!tBtn) {
          tBtn = document.createElement("button");
          tBtn.type = "button";
          tBtn.className = "buton ikincil-buton kucuk-btn";
          tBtn.setAttribute("data-takip-hedef", ad);
          aks.insertBefore(tBtn, aks.firstChild);
        }
        tBtn.textContent = takipEdiyorMu(ben, ad) ? "Takiptesin ✓" : "+ Takip";
      }
    });
  }

  /* ---- 5) Hızlı Önizleme Modalına 1 Tıkla Raf Seçici Ekle ---- */
  function onizlemeRafEnjekte() {
    const ic = document.getElementById("hizliOnizleIcerik");
    if (!ic) return;
    const aks = ic.querySelector(".onizle-aksiyon");
    if (!aks || ic.querySelector(".raf-hizli-bar")) return;
    const link = aks.querySelector('a[href*="oyun.html?id="]');
    const m = link && link.getAttribute("href").match(/id=([^&]+)/);
    if (!m) return;
    const id = decodeURIComponent(m[1]);
    const ben = oturumAdi();
    const mevcut = ben ? oyununRafi(ben, id) : "";
    const bar = document.createElement("div");
    bar.className = "raf-hizli-bar";
    bar.innerHTML =
      '<span>Oyun Rafı:</span>' +
      '<button type="button" class="' + (mevcut === "oynuyorum" ? "aktif" : "") + '" data-raf-ata="oynuyorum" data-raf-oyun="' + esc(id) + '">Oynuyorum</button>' +
      '<button type="button" class="' + (mevcut === "bitirdim" ? "aktif" : "") + '" data-raf-ata="bitirdim" data-raf-oyun="' + esc(id) + '">Bitirdim</button>' +
      '<button type="button" class="' + (mevcut === "oynayacagim" ? "aktif" : "") + '" data-raf-ata="oynayacagim" data-raf-oyun="' + esc(id) + '">Oynayacağım</button>';
    aks.parentElement.insertBefore(bar, aks);
  }

  document.addEventListener("click", function (e) {
    const pg = e.target.closest && e.target.closest("[data-profil-gor]");
    if (pg) {
      e.preventDefault();
      publicProfilAc(pg.getAttribute("data-profil-gor"));
      return;
    }
    const tk = e.target.closest && e.target.closest("[data-takip-hedef]");
    if (tk) {
      e.preventDefault();
      takipToggle(tk.getAttribute("data-takip-hedef"));
      uyeListesiZenginlestir();
      return;
    }
    const ra = e.target.closest && e.target.closest("[data-raf-ata]");
    if (ra) {
      e.preventDefault();
      const ben = oturumAdi();
      if (!ben) { location.href = "uye.html"; return; }
      const kod = ra.getAttribute("data-raf-ata");
      const oid = ra.getAttribute("data-raf-oyun");
      const aktif = ra.classList.contains("aktif");
      rafKaydet(ben, aktif ? "" : kod, oid);
      const bar = ra.parentElement;
      bar.querySelectorAll("[data-raf-ata]").forEach(function (b) {
        b.classList.toggle("aktif", !aktif && b === ra);
      });
    }
  });

  function baslat() {
    ustPanelSusle();
    profilimSayfasiKur();
    uyeListesiZenginlestir();
    const onz = document.getElementById("hizliOnizleModal");
    if (onz) {
      new MutationObserver(onizlemeRafEnjekte).observe(onz, { childList: true, subtree: true });
    }
    // Dinamik oluşturulan hizliOnizleModal'ı yakala
    new MutationObserver(function () {
      const m = document.getElementById("hizliOnizleIcerik");
      if (m) onizlemeRafEnjekte();
      uyeListesiZenginlestir();
    }).observe(document.body, { childList: true, subtree: false });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", baslat);
  else baslat();
  setTimeout(function () { ustPanelSusle(); uyeListesiZenginlestir(); }, 320);
})();
