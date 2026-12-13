/* ================= IndieVerse Ciddi Geliştirici Ağı (v17) =================
   Tek sayfa içinde 3 profesyonel geliştirici sekmesi:
   1) Ekip & Yetenek Eşleştirme (Senin Yeteneğin, Aradığın Rol, Oyun Motoru, Proje Aşaması + DM)
   2) 5 Geliştirici Atölyesi (#genel-gelistirme, #programci, #muzik-ve-ses, #cizer-ve-sanat, #tasarim)
      - Geliştirici suluboya sticker'ları (Fikir Ampulü, Kod Kristali, Parıltı, Ejder)
      - Görsel/taslak paylaşımı, oyun kartı ekleme, mesaj düzenleme/sabitleme, okunmamış sayacı.
   3) Birebir Özel Mesaj (DM) — Proje görüşmeleri, görsel & oyun kartı paylaşımı.
============================================================================= */
(function () {
  const SOHBET = "indieverse_sohbet";
  const ILAN = "indieverse_ilanlar";
  const DM_ANAHTAR = "indieverse_dm";
  const OKUNDU_ANAHTAR = "indieverse_ag_okundu";

  const STICKERLAR = [
    { id: "fikir", ad: "Harika Fikir" },
    { id: "kod", ad: "Teknik Destek" },
    { id: "parilti", ad: "İlham Verici" },
    { id: "ejder", ad: "Güçlü Proje" }
  ];

  const ODALAR = [
    { id: "genel", ad: "#genel-gelistirme", baslik: "Genel Geliştirme & Devlog", aciklama: "Proje ilerlemeleri, yol haritası paylaşımı ve stüdyo deneyimleri.", ikon: "roket" },
    { id: "programci", ad: "#programci", baslik: "Programcı Atölyesi", aciklama: "Godot, Unity, Unreal, JS, shader, yapay zekâ ve optimizasyon.", ikon: "simsek" },
    { id: "sanat", ad: "#cizer-ve-sanat", baslik: "Çizer & Karakter Tasarımı", aciklama: "Karakter konsepti, piksel art, 2D/3D modelleme ve arayüz sanatı.", ikon: "kalem" },
    { id: "muzik", ad: "#muzik-ve-ses", baslik: "Müzik & Ses Tasarımı", aciklama: "Oyun müzikleri, chiptune, atmosferik ses efektleri ve SFX.", ikon: "sesAcik" },
    { id: "tasarim", ad: "#tasarim", baslik: "Oyun & Bölüm Tasarımı", aciklama: "Oynanış dengesi, hikâye kurgusu, ekonomi ve oyun testi (playtest).", ikon: "pusula" }
  ];

  const modSekmeler = document.getElementById("agModSekmeler");
  const modPaneller = {
    ilanlar: document.getElementById("agModIlanlar"),
    odalar: document.getElementById("agModOdalar"),
    dm: document.getElementById("agModDm"),
    iletisim: document.getElementById("agModIletisim")
  };
  const dmSayacRozet = document.getElementById("dmSayacRozet");
  const ilanSayacRozet = document.getElementById("ilanSayacRozet");

  const sohbetKutu = document.getElementById("sohbetKutu");
  const sohbetFormu = document.getElementById("sohbetFormu");
  const ilanFormu = document.getElementById("ilanFormu");
  const ilanListesi = document.getElementById("ilanListesi");

  const kullanici = () => IV.oturum();
  const kimlik = () => IV.kimlikAnahtari();
  const ayni = (a, b) => IV.kucuk(a) === IV.kucuk(b);

  function saat(ts) {
    return new Date(ts).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  }
  function renk(ad) {
    let h = 0;
    for (const c of String(ad || "u")) h = (h * 31 + c.charCodeAt(0)) % 360;
    return "hsl(" + h + ", 62%, 44%)";
  }
  function uyari(baslik, metin) {
    IV.bildir("<b>" + IV.temiz(baslik) + "</b><span>" + IV.temiz(metin) + "</span>", "bilgi");
  }
  function adAlani(input) {
    if (!input) return;
    const me = kullanici();
    if (me) { input.value = me; input.readOnly = true; }
    else { input.readOnly = false; }
  }

  function listeleriDoldur() {
    const oList = document.getElementById("agOyunListesi");
    if (oList) {
      oList.innerHTML = IV.oyunlariGetir().map(o => '<option value="' + IV.temiz(o.ad) + '">').join("");
    }
    const uList = document.getElementById("dmUyeListesi");
    if (uList) {
      const me = kullanici();
      const hesaplar = IV.oku("indieverse_hesaplar", [])
        .map(h => h.kullanici)
        .filter(ad => ad && (!me || !ayni(ad, me)));
      uList.innerHTML = hesaplar.map(ad => '<option value="' + IV.temiz(ad) + '">').join("");
    }
  }

  function oyunBulAdla(ad) {
    const aranan = IV.kucuk(String(ad || "").trim());
    if (!aranan) return null;
    return IV.oyunlariGetir().find(o => IV.kucuk(o.ad) === aranan)
      || IV.oyunlariGetir().find(o => IV.kucuk(o.ad).includes(aranan))
      || null;
  }

  function miniOyunKartHtml(oyunId) {
    const o = IV.oyunlariGetir().find(x => x.id === oyunId);
    if (!o) return "";
    const { ort, adet } = IV.ortalama(o);
    const puanTxt = adet ? ort.toFixed(1) + "/5 (" + adet + ")" : "Henüz oy yok";
    return '<a class="sohbet-oyun-kart" href="oyun.html?id=' + encodeURIComponent(o.id) + '">' +
      '<span class="sohbet-oyun-ikon">' + IV.ikon("oyun", 18) + '</span>' +
      '<span class="sohbet-oyun-bilgi">' +
        '<b>' + IV.temiz(o.ad) + '</b>' +
        '<small>' + IV.temiz(IV.turler[o.tur] || o.tur) + ' · ' + IV.temiz(o.studyo || "") + ' · ' + puanTxt + '</small>' +
      '</span>' +
      '<span class="sohbet-oyun-git">İncele</span>' +
    '</a>';
  }

  function gorselBuyut(src) {
    const eski = document.getElementById("ivLightbox");
    if (eski) eski.remove();
    const kap = document.createElement("div");
    kap.id = "ivLightbox";
    kap.className = "iv-lightbox";
    kap.innerHTML = '<button type="button" class="iv-lb-kapat" aria-label="Kapat">' + IV.ikon("kapat", 20) + '</button>' +
      '<img src="' + src + '" alt="Paylaşılan görsel">';
    kap.addEventListener("click", e => {
      if (e.target === kap || e.target.closest(".iv-lb-kapat")) kap.remove();
    });
    document.body.appendChild(kap);
  }

  function okunduGetir() { return IV.oku(OKUNDU_ANAHTAR, {}); }
  function okunduIsaretle(anahtar) {
    const o = okunduGetir();
    o[anahtar] = Date.now();
    try { localStorage.setItem(OKUNDU_ANAHTAR, JSON.stringify(o)); } catch (e) {}
  }

  /* ---------- Üst Mod Sekme Geçişi ---------- */
  let aktifMod = "ilanlar";
  function modaGec(mod) {
    aktifMod = mod;
    Object.entries(modPaneller).forEach(([k, el]) => { if (el) el.hidden = (k !== mod); });
    modSekmeler.querySelectorAll(".sekme").forEach(b => b.classList.toggle("aktif", b.dataset.mod === mod));
    if (mod === "dm") { dmListeCiz(); dmAkisCiz(); }
    else if (mod === "ilanlar") { ilanCiz(); }
    else if (mod === "iletisim") { iletisimCiz(); }
    else { okunduIsaretle("oda:" + aktifOda); sohbetCiz(); }
  }
  modSekmeler.addEventListener("click", e => {
    const btn = e.target.closest(".sekme[data-mod]");
    if (btn) modaGec(btn.dataset.mod);
  });

  document.getElementById("sohbetGorselIkon").innerHTML = IV.ikon("resim", 15);
  document.getElementById("sohbetOyunBtn").innerHTML = IV.ikon("oyun", 15) + " Oyun Ekle";
  document.getElementById("dmGorselIkon").innerHTML = IV.ikon("resim", 15);
  document.getElementById("dmOyunBtn").innerHTML = IV.ikon("oyun", 15) + " Oyun Ekle";

  /* =====================================================================
     1) EKİP & YETENEK EŞLEŞTİRME
  ===================================================================== */
  function ilanGetir() {
    const v = IV.oku(ILAN, null);
    if (Array.isArray(v)) {
      return v.map(i => Object.assign({ durum: "acik", ilgilenenler: [], yetenek: "", motor: "Fark Etmez", asama: "Prototip" }, i));
    }
    return [];
  }

  const ilanFiltre = document.createElement("div");
  ilanFiltre.className = "ilan-filtre";
  ilanFiltre.innerHTML =
    '<select id="rolFiltre"><option value="hepsi">Tüm aranan roller</option></select>' +
    '<select id="motorFiltre"><option value="hepsi">Tüm oyun motorları</option>' +
      '<option value="Godot">Godot</option><option value="Unity">Unity</option>' +
      '<option value="Unreal Engine">Unreal Engine</option><option value="HTML5 / JS">HTML5 / JS</option>' +
      '<option value="GameMaker">GameMaker</option><option value="Fark Etmez">Fark Etmez</option>' +
    '</select>' +
    '<label class="filtre-cek"><input type="checkbox" id="sadeceAcik"> Sadece açık ilanlar</label>';
  ilanListesi.parentNode.insertBefore(ilanFiltre, ilanListesi);
  const rolFiltre = ilanFiltre.querySelector("#rolFiltre");
  const motorFiltre = ilanFiltre.querySelector("#motorFiltre");
  const sadeceAcik = ilanFiltre.querySelector("#sadeceAcik");

  function rolSecenekleri(liste) {
    const secili = rolFiltre.value;
    const roller = [...new Set(liste.map(i => i.rol).filter(Boolean))];
    rolFiltre.innerHTML = '<option value="hepsi">Tüm aranan roller</option>' +
      roller.map(r => '<option value="' + IV.temiz(r) + '">' + IV.temiz(r) + '</option>').join("");
    if (roller.includes(secili)) rolFiltre.value = secili;
  }

  function ilanCiz() {
    const liste = ilanGetir();
    const acikSayi = liste.filter(i => i.durum !== "kapali").length;
    ilanSayacRozet.textContent = String(acikSayi);
    ilanSayacRozet.hidden = acikSayi === 0;

    rolSecenekleri(liste);
    const k = kimlik();
    const me = kullanici();
    const goster = liste.filter(i =>
      (rolFiltre.value === "hepsi" || i.rol === rolFiltre.value) &&
      (motorFiltre.value === "hepsi" || i.motor === motorFiltre.value) &&
      (!sadeceAcik.checked || i.durum !== "kapali")
    );
    if (!goster.length) {
      ilanListesi.innerHTML = '<div class="bos-durum">' + IV.ikon("ekip", 28) +
        '<p>Henüz ekip veya yetenek ilanı yok.</p><small>Soldaki formdan kendi yeteneğini ve aradığın rolü belirterek ilk proje ortaklığını başlat!</small></div>';
      return;
    }
    ilanListesi.innerHTML = goster.map(i => {
      const sv = IV.yazarRozet ? IV.yazarRozet(i.kisi) : null;
      const rozet = sv ? '<img class="yazar-rozet" src="' + IV.rozetUrl(sv, true) + '" alt="' + IV.temiz(sv.ad) + '" title="' + IV.temiz(sv.ad) + '">' : "";
      const benim = (me && ayni(i.kisi, me)) || i.sahip === k;
      const kapali = i.durum === "kapali";
      const ilg = i.ilgilenenler || [];
      const basvurdum = ilg.includes(k);
      return '<div class="ilan dev-ilan' + (kapali ? ' kapali' : '') + '" data-id="' + i.id + '">' +
        '<div class="ilan-ust">' +
          '<button type="button" class="kisi-link" data-profil="' + IV.temiz(i.kisi) + '"><b>' + IV.temiz(i.kisi) + '</b></button>' + rozet +
          '<span class="durum-rozet ' + (kapali ? 'kapali' : 'acik') + '">' + (kapali ? 'Ekip Kuruldu' : 'Açık İlan') + '</span>' +
        '</div>' +
        '<div class="dev-eslesme-serit">' +
          (i.yetenek ? '<span class="etiket yetenek-rozet">' + IV.ikon("kalem", 12) + ' Yetenek: ' + IV.temiz(i.yetenek) + '</span>' : '') +
          '<span class="etiket aranan-rozet">' + IV.ikon("hedef", 12) + ' Aranan: ' + IV.temiz(i.rol) + '</span>' +
          (i.motor ? '<span class="etiket motor-rozet">' + IV.ikon("arac", 12) + ' ' + IV.temiz(i.motor) + '</span>' : '') +
          (i.asama ? '<span class="etiket">' + IV.temiz(i.asama) + '</span>' : '') +
        '</div>' +
        '<p>' + IV.temiz(i.metin) + '</p>' +
        '<div class="ilan-alt">' +
          (!benim && !kapali ? '<button type="button" class="ilan-btn' + (basvurdum ? ' aktif' : '') + '" data-ilgi="1">' + IV.ikon("ekip", 13) + ' ' + (basvurdum ? 'Başvuruldu' : 'Başvur / İlgilen') + ' (' + ilg.length + ')</button>' : '<span class="ilan-sayi">' + ilg.length + ' geliştirici ilgilendi</span>') +
          (!benim ? '<button type="button" class="ilan-btn" data-dm-kisi="' + IV.temiz(i.kisi) + '">' + IV.ikon("dm", 13) + ' DM ile Görüş</button>' : '') +
          (benim ? '<button type="button" class="ilan-btn" data-durum="1">' + (kapali ? 'Tekrar Aç' : 'Ekip Kuruldu') + '</button>' : '') +
          (benim ? '<button type="button" class="ilan-btn sil" data-sil="1">' + IV.ikon("sil", 13) + ' Sil</button>' : '') +
        '</div>' +
      '</div>';
    }).join("");
  }

  ilanFormu.addEventListener("submit", e => {
    e.preventDefault();
    if (!IV.hizSiniri("ilan", 4000)) { uyari("Biraz yavaş", "Yeni ilan için birkaç saniye bekle."); return; }
    const kisi = (kullanici() || ilanFormu.kisi.value).trim();
    const yetenek = ilanFormu.yetenek.value.trim();
    const rol = ilanFormu.rol.value.trim();
    const motor = ilanFormu.motor.value;
    const asama = ilanFormu.asama.value;
    const metin = ilanFormu.metin.value.trim();
    if (!kisi || !rol || !metin) return;
    const l = ilanGetir();
    l.unshift({ id: "i" + Date.now(), kisi, yetenek, rol, motor, asama, metin, durum: "acik", sahip: kimlik(), ilgilenenler: [], tarih: Date.now() });
    IV.yaz(ILAN, l);
    if (IV.ses) IV.ses("basari");
    IV.xpKazan("ilan", "i-" + Date.now());
    ilanFormu.yetenek.value = "";
    ilanFormu.rol.value = "";
    ilanFormu.metin.value = "";
    ilanCiz();
  });

  ilanListesi.addEventListener("click", async e => {
    const pr = e.target.closest(".kisi-link[data-profil]");
    if (pr && typeof IV.miniProfilAc === "function") { IV.miniProfilAc(pr.dataset.profil); return; }
    const dmBtn = e.target.closest("[data-dm-kisi]");
    if (dmBtn) { dmBaslat(dmBtn.dataset.dmKisi); return; }

    const kart = e.target.closest(".ilan");
    if (!kart) return;
    const id = kart.dataset.id;
    const l = ilanGetir();
    const i = l.find(x => x.id === id);
    if (!i) return;

    if (e.target.closest("[data-ilgi]")) {
      const k = kimlik();
      const idx = i.ilgilenenler.indexOf(k);
      if (idx === -1) {
        i.ilgilenenler.push(k);
        if (IV.bildirimEkle && IV.hesapBul(i.kisi)) {
          IV.bildirimEkle(i.kisi, (kullanici() || "Bir geliştirici") + " '" + i.rol + "' ekip ilanına başvurdu.");
        }
      } else {
        i.ilgilenenler.splice(idx, 1);
      }
      IV.yaz(ILAN, l);
      ilanCiz();
      return;
    }
    if (e.target.closest("[data-durum]")) {
      i.durum = i.durum === "kapali" ? "acik" : "kapali";
      IV.yaz(ILAN, l);
      ilanCiz();
      return;
    }
    if (e.target.closest("[data-sil]")) {
      const ok = IV.onay ? await IV.onay("Bu ilanı kalıcı olarak silmek istiyor musun?", "İlanı Sil") : confirm("İlan silinsin mi?");
      if (!ok) return;
      IV.yaz(ILAN, l.filter(x => x.id !== id));
      ilanCiz();
    }
  });

  rolFiltre.addEventListener("change", ilanCiz);
  motorFiltre.addEventListener("change", ilanCiz);
  sadeceAcik.addEventListener("change", ilanCiz);

  /* =====================================================================
     2) 5 GELİŞTİRİCİ ATÖLYESİ
  ===================================================================== */
  function sohbetGetir() {
    const ham = IV.oku(SOHBET, null);
    const v = {};
    if (ham && typeof ham === "object" && !Array.isArray(ham)) Object.assign(v, ham);
    ODALAR.forEach(o => { if (!Array.isArray(v[o.id])) v[o.id] = []; });
    return v;
  }

  let aktifOda = "genel";
  let odaArama = "";
  let yanitlanan = null;
  let duzenlenenId = null;
  let secilenGorsel = "";
  let secilenOyunId = "";

  const sohbetSarici = sohbetKutu.parentNode;

  const kanalPanel = document.createElement("div");
  kanalPanel.className = "oda-panel";
  kanalPanel.innerHTML =
    '<div class="oda-grup">' +
      '<span class="oda-grup-baslik">' + IV.ikon("arac", 13) + ' Geliştirici Atölyeleri (Teknik &amp; Üretim Odaları)</span>' +
      '<div class="oda-butonlar">' +
        ODALAR.map(o =>
          '<button type="button" class="oda-btn" data-oda="' + o.id + '">' + IV.ikon(o.ikon, 13) + ' ' + IV.temiz(o.ad) + ' <span class="oda-sayac"></span></button>'
        ).join("") +
      '</div>' +
    '</div>';

  const odaBilgi = document.createElement("div");
  odaBilgi.className = "oda-bilgi-bar";
  odaBilgi.innerHTML =
    '<div class="oda-bilgi-metin"><b id="odaBaslik"></b><small id="odaAciklama"></small></div>' +
    '<input type="search" id="odaAra" class="oda-ara" placeholder="Atölyede ara...">';

  const sabitBand = document.createElement("div");
  sabitBand.className = "sabit-mesaj-band";
  sabitBand.hidden = true;

  const yanitBar = document.createElement("div");
  yanitBar.className = "yanit-bar";
  yanitBar.hidden = true;

  sohbetSarici.insertBefore(kanalPanel, sohbetKutu);
  sohbetSarici.insertBefore(odaBilgi, sohbetKutu);
  sohbetSarici.insertBefore(sabitBand, sohbetKutu);
  sohbetSarici.insertBefore(yanitBar, document.getElementById("sohbetEkOnizleme"));

  function ekOnizlemeCiz(kutuId, gorsel, oyunId, temizleCb) {
    const el = document.getElementById(kutuId);
    if (!el) return;
    if (!gorsel && !oyunId) { el.hidden = true; el.innerHTML = ""; return; }
    const o = oyunId ? IV.oyunlariGetir().find(x => x.id === oyunId) : null;
    el.hidden = false;
    el.innerHTML =
      (gorsel ? '<span class="ek-chip"><img src="' + gorsel + '" alt="Önizleme"> Görsel hazır <button type="button" data-kaldir="gorsel" aria-label="Kaldır">' + IV.ikon("kapat", 12) + '</button></span>' : '') +
      (o ? '<span class="ek-chip">' + IV.ikon("oyun", 13) + ' ' + IV.temiz(o.ad) + ' <button type="button" data-kaldir="oyun" aria-label="Kaldır">' + IV.ikon("kapat", 12) + '</button></span>' : '');
    el.onclick = e => {
      const btn = e.target.closest("[data-kaldir]");
      if (btn) temizleCb(btn.dataset.kaldir);
    };
  }

  function yanitBarCiz() {
    if (duzenlenenId) {
      yanitBar.hidden = false;
      yanitBar.innerHTML = '<span>' + IV.ikon("kalem", 13) + ' Mesajını düzenliyorsun</span><button type="button" class="yanit-iptal">İptal</button>';
      return;
    }
    if (!yanitlanan) { yanitBar.hidden = true; return; }
    yanitBar.hidden = false;
    yanitBar.innerHTML =
      '<span><b>' + IV.temiz(yanitlanan.kisi) + '</b> mesajına yanıt veriyorsun: “' + IV.temiz(yanitlanan.metin.slice(0, 55)) + '”</span>' +
      '<button type="button" class="yanit-iptal">İptal</button>';
  }

  function sohbetCiz() {
    const tum = sohbetGetir();
    const okundu = okunduGetir();
    const oda = ODALAR.find(o => o.id === aktifOda) || ODALAR[0];
    document.getElementById("odaBaslik").textContent = oda.ad + " · " + oda.baslik;
    document.getElementById("odaAciklama").textContent = oda.aciklama;

    kanalPanel.querySelectorAll(".oda-btn").forEach(b => {
      const id = b.dataset.oda;
      const arr = tum[id] || [];
      const sonOkuma = okundu["oda:" + id] || 0;
      const okunmamis = id === aktifOda ? 0 : arr.filter(m => m.tarih > sonOkuma && m.sahip !== kimlik()).length;
      b.classList.toggle("aktif", id === aktifOda);
      const s = b.querySelector(".oda-sayac");
      if (okunmamis > 0) { s.textContent = "+" + okunmamis; s.classList.add("okunmamis"); }
      else { s.textContent = arr.length ? String(arr.length) : ""; s.classList.remove("okunmamis"); }
    });

    const liste = tum[aktifOda] || [];
    const sabit = liste.find(m => m.sabit);
    if (sabit) {
      sabitBand.hidden = false;
      sabitBand.innerHTML =
        '<div class="sabit-icerik">' + IV.ikon("sabit", 14) + ' <b>Sabitlenen:</b> <span>' +
        IV.temiz(sabit.kisi) + ': ' + IV.temiz((sabit.metin || "Paylaşılan medya").slice(0, 95)) + '</span></div>' +
        '<button type="button" class="sabit-kaldir" data-sabit-id="' + sabit.id + '">Kaldır</button>';
    } else {
      sabitBand.hidden = true;
    }

    const q = IV.kucuk(odaArama.trim());
    const gorunen = q ? liste.filter(m => IV.kucuk(m.kisi + " " + (m.metin || "")).includes(q)) : liste;

    if (!gorunen.length) {
      sohbetKutu.innerHTML =
        '<div class="bos-durum">' + IV.ikon(oda.ikon, 28) +
        '<p><b>' + IV.temiz(oda.ad) + '</b> ' + (q ? 'atölyesinde aramana uyan mesaj yok.' : 'atölyesinde henüz teknik paylaşım yok.') + '</p>' +
        '<small>' + (q ? 'Farklı bir anahtar kelime dene.' : 'İlk teknik sorunu, taslak görselini veya devlog güncellemeni paylaş!') + '</small></div>';
      return;
    }

    const me = kullanici();
    const k = kimlik();
    sohbetKutu.innerHTML = gorunen.map(m => {
      const sv = IV.yazarRozet ? IV.yazarRozet(m.kisi) : null;
      const rozet = sv ? '<img class="yazar-rozet" src="' + IV.rozetUrl(sv, true) + '" alt="' + IV.temiz(sv.ad) + '" title="' + IV.temiz(sv.ad) + '">' : "";
      const benim = (me && ayni(m.kisi, me)) || m.sahip === k;
      const alinti = m.yanit ? '<div class="mesaj-alinti"><b>' + IV.temiz(m.yanit.kisi) + ':</b> ' + IV.temiz(m.yanit.metin) + '</div>' : "";
      const metin = m.metin ? (IV.spoilerHtml ? IV.spoilerHtml(IV.temiz(m.metin)) : IV.temiz(m.metin)) : "";
      const gorselHtml = m.gorsel ? '<div class="sohbet-gorsel-kap"><img class="sohbet-gorsel" src="' + m.gorsel + '" alt="Atölye görseli" data-buyut="1"></div>' : "";
      const oyunHtml = m.oyunId ? miniOyunKartHtml(m.oyunId) : "";
      const tepkiler = m.tepkiler || {};
      const tepkiBtn = STICKERLAR.map(st => {
        const arr = tepkiler[st.id] || [];
        const aktif = arr.includes(k) ? " aktif" : "";
        return '<button type="button" class="sohbet-tepki' + aktif + '" data-tepki="' + st.id + '" title="' + st.ad + '">' +
          '<img class="sticker-mini" src="img/sticker-' + st.id + '.png" alt="' + st.ad + '">' +
          (arr.length ? '<span>' + arr.length + '</span>' : '') + '</button>';
      }).join("");
      const duzHtml = m.duzenlendi ? '<span class="duzenlendi-etiket">(düzenlendi)</span>' : '';
      const devTagHtml = m.devEtiket ? '<span class="etiket durum">' + IV.temiz(m.devEtiket) + '</span>' : '';
      return '<div class="mesaj' + (benim ? ' benim' : '') + (m.sabit ? ' sabitli' : '') + '" data-id="' + m.id + '">' +
        '<div class="mesaj-ust">' +
          '<span class="mesaj-avatar" style="background:' + renk(m.kisi) + '">' + IV.temiz(m.kisi.charAt(0).toUpperCase()) + '</span>' +
          '<button type="button" class="kisi-link" data-profil="' + IV.temiz(m.kisi) + '"><b>' + IV.temiz(m.kisi) + '</b></button>' +
          rozet + devTagHtml +
          '<span class="mesaj-saat">' + saat(m.tarih) + ' ' + duzHtml + '</span>' +
          '<div class="mesaj-islem">' +
            '<button type="button" class="mesaj-btn" data-sabit="1" title="' + (m.sabit ? 'Sabitlemeyi kaldır' : 'Atölyeye sabitle') + '">' + IV.ikon("sabit", 13) + '</button>' +
            '<button type="button" class="mesaj-btn" data-yanit="1" title="Yanıtla">' + IV.ikon("sohbet", 13) + '</button>' +
            (!benim ? '<button type="button" class="mesaj-btn" data-dm-kisi="' + IV.temiz(m.kisi) + '" title="DM ile iletişime geç">' + IV.ikon("dm", 13) + '</button>' : '') +
            (benim ? '<button type="button" class="mesaj-btn" data-duzenle="1" title="Düzenle">' + IV.ikon("kalem", 13) + '</button>' : '') +
            (benim ? '<button type="button" class="mesaj-btn sil" data-sil="1" title="Sil">' + IV.ikon("sil", 13) + '</button>' : '') +
          '</div>' +
        '</div>' +
        alinti +
        (metin ? '<div class="mesaj-metin">' + metin + '</div>' : '') +
        gorselHtml + oyunHtml +
        '<div class="mesaj-tepkiler">' + tepkiBtn + '</div>' +
      '</div>';
    }).join("");
    sohbetKutu.scrollTop = sohbetKutu.scrollHeight;
  }

  function odayaGec(id) {
    if (!ODALAR.some(o => o.id === id)) return;
    aktifOda = id;
    yanitlanan = null;
    duzenlenenId = null;
    yanitBarCiz();
    okunduIsaretle("oda:" + id);
    sohbetCiz();
  }

  kanalPanel.addEventListener("click", e => {
    const b = e.target.closest(".oda-btn[data-oda]");
    if (b) odayaGec(b.dataset.oda);
  });
  odaBilgi.querySelector("#odaAra").addEventListener("input", e => { odaArama = e.target.value; sohbetCiz(); });
  sabitBand.addEventListener("click", e => {
    if (!e.target.closest(".sabit-kaldir")) return;
    const tum = sohbetGetir();
    (tum[aktifOda] || []).forEach(m => { m.sabit = false; });
    IV.yaz(SOHBET, tum);
    sohbetCiz();
  });
  yanitBar.addEventListener("click", e => {
    if (e.target.closest(".yanit-iptal")) {
      yanitlanan = null; duzenlenenId = null;
      if (sohbetFormu.metin) sohbetFormu.metin.value = "";
      yanitBarCiz();
    }
  });

  function sohbetEkYenile() {
    ekOnizlemeCiz("sohbetEkOnizleme", secilenGorsel, secilenOyunId, tur => {
      if (tur === "gorsel") secilenGorsel = "";
      if (tur === "oyun") secilenOyunId = "";
      sohbetEkYenile();
    });
  }
  document.getElementById("sohbetGorselInput").addEventListener("change", async e => {
    const dosya = e.target.files && e.target.files[0];
    if (!dosya) return;
    try { secilenGorsel = await IV.gorselSikistir(dosya, 540, 0.78); sohbetEkYenile(); }
    catch (err) { uyari("Görsel yüklenemedi", "Geçerli bir resim dosyası seç."); }
    e.target.value = "";
  });

  const sohbetOyunSecici = document.getElementById("sohbetOyunSecici");
  document.getElementById("sohbetOyunBtn").addEventListener("click", () => {
    sohbetOyunSecici.hidden = !sohbetOyunSecici.hidden;
    if (!sohbetOyunSecici.hidden) document.getElementById("sohbetOyunAra").focus();
  });
  document.getElementById("sohbetOyunKapatBtn").addEventListener("click", () => { sohbetOyunSecici.hidden = true; });
  document.getElementById("sohbetOyunEkleBtn").addEventListener("click", () => {
    const o = oyunBulAdla(document.getElementById("sohbetOyunAra").value);
    if (!o) { uyari("Oyun bulunamadı", "Listeden bir oyun seçebilirsin."); return; }
    secilenOyunId = o.id;
    document.getElementById("sohbetOyunAra").value = "";
    sohbetOyunSecici.hidden = true;
    sohbetEkYenile();
  });

  sohbetKutu.addEventListener("click", async e => {
    const img = e.target.closest("img[data-buyut]");
    if (img) { gorselBuyut(img.src); return; }
    const sp = e.target.closest(".spoiler");
    if (sp) { sp.classList.toggle("acik"); return; }
    const pr = e.target.closest(".kisi-link[data-profil]");
    if (pr && typeof IV.miniProfilAc === "function") { IV.miniProfilAc(pr.dataset.profil); return; }
    const dmBtn = e.target.closest("[data-dm-kisi]");
    if (dmBtn) { dmBaslat(dmBtn.dataset.dmKisi); return; }

    const kart = e.target.closest(".mesaj");
    if (!kart) return;
    const id = kart.dataset.id;
    const tum = sohbetGetir();
    const arr = tum[aktifOda] || [];
    const m = arr.find(x => x.id === id);
    if (!m) return;

    if (e.target.closest("[data-yanit]")) {
      duzenlenenId = null;
      yanitlanan = { id: m.id, kisi: m.kisi, metin: m.metin || "Paylaşılan medya" };
      yanitBarCiz(); sohbetFormu.metin.focus(); return;
    }
    if (e.target.closest("[data-duzenle]")) {
      yanitlanan = null; duzenlenenId = m.id;
      sohbetFormu.metin.value = m.metin || ""; sohbetFormu.metin.focus(); yanitBarCiz(); return;
    }
    if (e.target.closest("[data-sabit]")) {
      const yeniDurum = !m.sabit;
      arr.forEach(x => { x.sabit = false; });
      m.sabit = yeniDurum;
      IV.yaz(SOHBET, tum); sohbetCiz(); return;
    }
    if (e.target.closest("[data-sil]")) {
      const ok = IV.onay ? await IV.onay("Bu mesajı silmek istediğine emin misin?", "Mesajı Sil") : confirm("Mesaj silinsin mi?");
      if (!ok) return;
      tum[aktifOda] = arr.filter(x => x.id !== id);
      IV.yaz(SOHBET, tum); sohbetCiz(); return;
    }
    const tb = e.target.closest("[data-tepki]");
    if (tb) {
      const tur = tb.dataset.tepki;
      const k = kimlik();
      if (!m.tepkiler) m.tepkiler = {};
      if (!Array.isArray(m.tepkiler[tur])) m.tepkiler[tur] = [];
      const idx = m.tepkiler[tur].indexOf(k);
      if (idx === -1) m.tepkiler[tur].push(k);
      else m.tepkiler[tur].splice(idx, 1);
      IV.yaz(SOHBET, tum);
      if (IV.ses) IV.ses("tik");
      sohbetCiz();
    }
  });

  sohbetFormu.addEventListener("submit", e => {
    e.preventDefault();
    const kisi = (kullanici() || sohbetFormu.kisi.value).trim();
    const metin = sohbetFormu.metin.value.trim();
    if (!kisi) return;
    if (!metin && !secilenGorsel && !secilenOyunId) return;

    const tum = sohbetGetir();
    if (duzenlenenId) {
      const m = (tum[aktifOda] || []).find(x => x.id === duzenlenenId);
      if (m) { m.metin = metin; m.duzenlendi = true; IV.yaz(SOHBET, tum); }
      duzenlenenId = null; sohbetFormu.metin.value = ""; yanitBarCiz(); sohbetCiz(); return;
    }
    if (!IV.hizSiniri("sohbet", 2000)) { uyari("Biraz yavaş", "Yeni mesaj için 2 saniye bekle."); return; }

    tum[aktifOda].push({
      id: "m" + Date.now(), kisi, metin, devEtiket: (sohbetFormu.devEtiket ? sohbetFormu.devEtiket.value : ""), gorsel: secilenGorsel || "", oyunId: secilenOyunId || "",
      sahip: kimlik(), tarih: Date.now(),
      yanit: yanitlanan ? { kisi: yanitlanan.kisi, metin: yanitlanan.metin.slice(0, 80) } : null,
      tepkiler: {}
    });
    if (tum[aktifOda].length > 100) tum[aktifOda] = tum[aktifOda].slice(-100);
    IV.yaz(SOHBET, tum);
    okunduIsaretle("oda:" + aktifOda);
    if (IV.ses) IV.ses("bildirim");
    IV.xpKazan("sohbet", aktifOda + "-" + Date.now());
    yanitlanan = null; secilenGorsel = ""; secilenOyunId = "";
    yanitBarCiz(); sohbetEkYenile(); sohbetFormu.metin.value = ""; sohbetCiz();
  });

  /* =====================================================================
     3) ÖZEL MESAJ (DM) SİSTEMİ
  ===================================================================== */
  const dmKonusmaListesi = document.getElementById("dmKonusmaListesi");
  const dmBaslik = document.getElementById("dmBaslik");
  const dmAkis = document.getElementById("dmAkis");
  const dmFormu = document.getElementById("dmFormu");
  const dmBenInput = document.getElementById("dmBenInput");
  let aktifDmKisi = "";
  let dmGorsel = "";
  let dmOyunId = "";

  function dmGetir() {
    const v = IV.oku(DM_ANAHTAR, {});
    return (v && typeof v === "object" && !Array.isArray(v)) ? v : {};
  }
  function dmKodu(a, b) { return [IV.kucuk(a), IV.kucuk(b)].sort().join("::"); }
  function benimAdim() {
    return (kullanici() || (dmBenInput && dmBenInput.value.trim()) || IV.oku("indieverse_ad", "") || "Misafir").trim();
  }

  function dmSayacGuncelle() {
    const ben = benimAdim();
    const tum = dmGetir();
    const okundu = okunduGetir();
    let toplam = 0;
    Object.entries(tum).forEach(([kod, arr]) => {
      if (!Array.isArray(arr) || !arr.length) return;
      if (!kod.split("::").includes(IV.kucuk(ben))) return;
      const sonOkuma = okundu["dm:" + kod] || 0;
      toplam += arr.filter(m => m.tarih > sonOkuma && !ayni(m.gonderen, ben)).length;
    });
    dmSayacRozet.textContent = String(toplam);
    dmSayacRozet.hidden = toplam === 0;
  }

  function dmListeCiz() {
    const ben = benimAdim();
    const tum = dmGetir();
    const okundu = okunduGetir();
    const konusmalar = [];
    Object.entries(tum).forEach(([kod, arr]) => {
      if (!Array.isArray(arr) || !arr.length) return;
      if (!kod.split("::").includes(IV.kucuk(ben))) return;
      const son = arr[arr.length - 1];
      const diger = ayni(son.gonderen, ben) ? son.alici : son.gonderen;
      const sonOkuma = okundu["dm:" + kod] || 0;
      const okunmamis = arr.filter(m => m.tarih > sonOkuma && !ayni(m.gonderen, ben)).length;
      konusmalar.push({ kod, diger, son, okunmamis });
    });
    if (aktifDmKisi && !konusmalar.some(k => ayni(k.diger, aktifDmKisi))) {
      konusmalar.unshift({ kod: dmKodu(ben, aktifDmKisi), diger: aktifDmKisi, son: null, okunmamis: 0 });
    }
    konusmalar.sort((a, b) => ((b.son && b.son.tarih) || Date.now()) - ((a.son && a.son.tarih) || Date.now()));

    dmKonusmaListesi.innerHTML = konusmalar.length
      ? konusmalar.map(k => {
          const aktif = ayni(k.diger, aktifDmKisi) ? " aktif" : "";
          const ozet = k.son ? (k.son.metin || (k.son.gorsel ? "Görsel gönderdi" : "Oyun kartı paylaştı")) : "Yeni görüşme";
          return '<button type="button" class="dm-kisi-btn' + aktif + '" data-kisi="' + IV.temiz(k.diger) + '">' +
            '<span class="mesaj-avatar" style="background:' + renk(k.diger) + '">' + IV.temiz(k.diger.charAt(0).toUpperCase()) + '</span>' +
            '<span class="dm-kisi-bilgi"><b>' + IV.temiz(k.diger) + '</b><small>' + IV.temiz(ozet.slice(0, 34)) + '</small></span>' +
            (k.okunmamis ? '<span class="oda-sayac okunmamis">' + k.okunmamis + '</span>' : '') +
          '</button>';
        }).join("")
      : '<div class="bos-durum kucuk">' + IV.ikon("dm", 22) + '<p>Henüz özel görüşme yok.</p><small>Ekip ilanlarından veya yukarıdan bir geliştiriciyle sohbet başlatabilirsin.</small></div>';
    dmSayacGuncelle();
  iletisimCiz();
  hashKontrol();
  }

  function dmAkisCiz() {
    const ben = benimAdim();
    if (!aktifDmKisi) {
      dmBaslik.innerHTML = '<span>' + IV.ikon("dm", 16) + ' Birebir Geliştirici Görüşmeleri (DM)</span>';
      dmAkis.innerHTML = '<div class="bos-durum">' + IV.ikon("dm", 28) + '<p>Soldan bir kişi seç veya yeni sohbet başlat.</p><small>Ekip ortaklığı, taslak ve proje detaylarını birebir konuş.</small></div>';
      return;
    }
    const kod = dmKodu(ben, aktifDmKisi);
    okunduIsaretle("dm:" + kod);
    const sv = IV.yazarRozet ? IV.yazarRozet(aktifDmKisi) : null;
    const rozet = sv ? '<img class="yazar-rozet" src="' + IV.rozetUrl(sv, true) + '" alt="' + IV.temiz(sv.ad) + '">' : "";
    dmBaslik.innerHTML = '<div class="dm-baslik-sol"><span class="mesaj-avatar" style="background:' + renk(aktifDmKisi) + '">' + IV.temiz(aktifDmKisi.charAt(0).toUpperCase()) + '</span><div><b>' + IV.temiz(aktifDmKisi) + '</b> ' + rozet + '<small>Birebir Proje Sohbeti</small></div></div>';

    const liste = dmGetir()[kod] || [];
    dmAkis.innerHTML = liste.length
      ? liste.map(m => {
          const benim = ayni(m.gonderen, ben);
          const metin = m.metin ? (IV.spoilerHtml ? IV.spoilerHtml(IV.temiz(m.metin)) : IV.temiz(m.metin)) : "";
          const gorselHtml = m.gorsel ? '<div class="sohbet-gorsel-kap"><img class="sohbet-gorsel" src="' + m.gorsel + '" alt="DM görseli" data-buyut="1"></div>' : "";
          const oyunHtml = m.oyunId ? miniOyunKartHtml(m.oyunId) : "";
          return '<div class="mesaj' + (benim ? ' benim' : '') + '"><div class="mesaj-ust"><b>' + IV.temiz(m.gonderen) + '</b><span class="mesaj-saat">' + saat(m.tarih) + '</span></div>' +
            (metin ? '<div class="mesaj-metin">' + metin + '</div>' : '') + gorselHtml + oyunHtml + '</div>';
        }).join("")
      : '<div class="bos-durum">' + IV.ikon("sohbet", 26) + '<p><b>' + IV.temiz(aktifDmKisi) + '</b> ile görüşmeyi başlat.</p><small>İlk mesajı gönder!</small></div>';
    dmAkis.scrollTop = dmAkis.scrollHeight;
    dmSayacGuncelle();
  }

  function dmBaslat(hedef) {
    const ad = String(hedef || "").trim();
    if (!ad) { uyari("Kullanıcı adı yaz", "Mesajlaşmak istediğin kişinin adını gir."); return; }
    if (ayni(ad, benimAdim())) { uyari("Kendi hesabın", "Başka bir geliştiriciyle sohbet başlatabilirsin."); return; }
    aktifDmKisi = ad;
    modaGec("dm");
    dmListeCiz();
    dmAkisCiz();
    if (dmFormu.metin) dmFormu.metin.focus();
  }

  function dmEkYenile() {
    ekOnizlemeCiz("dmEkOnizleme", dmGorsel, dmOyunId, tur => {
      if (tur === "gorsel") dmGorsel = "";
      if (tur === "oyun") dmOyunId = "";
      dmEkYenile();
    });
  }

  document.getElementById("dmBaslatBtn").addEventListener("click", () => {
    const inp = document.getElementById("dmYeniKisi");
    dmBaslat(inp.value); inp.value = "";
  });
  dmKonusmaListesi.addEventListener("click", e => {
    const b = e.target.closest(".dm-kisi-btn[data-kisi]");
    if (!b) return;
    aktifDmKisi = b.dataset.kisi; dmListeCiz(); dmAkisCiz();
  });
  dmAkis.addEventListener("click", e => {
    const img = e.target.closest("img[data-buyut]");
    if (img) gorselBuyut(img.src);
  });
  document.getElementById("dmGorselInput").addEventListener("change", async e => {
    const dosya = e.target.files && e.target.files[0];
    if (!dosya) return;
    try { dmGorsel = await IV.gorselSikistir(dosya, 540, 0.78); dmEkYenile(); }
    catch (err) { uyari("Görsel yüklenemedi", "Geçerli bir resim dosyası seç."); }
    e.target.value = "";
  });
  const dmOyunSecici = document.getElementById("dmOyunSecici");
  document.getElementById("dmOyunBtn").addEventListener("click", () => {
    dmOyunSecici.hidden = !dmOyunSecici.hidden;
    if (!dmOyunSecici.hidden) document.getElementById("dmOyunAra").focus();
  });
  document.getElementById("dmOyunKapatBtn").addEventListener("click", () => { dmOyunSecici.hidden = true; });
  document.getElementById("dmOyunEkleBtn").addEventListener("click", () => {
    const o = oyunBulAdla(document.getElementById("dmOyunAra").value);
    if (!o) { uyari("Oyun bulunamadı", "Listeden bir oyun seçebilirsin."); return; }
    dmOyunId = o.id; document.getElementById("dmOyunAra").value = ""; dmOyunSecici.hidden = true; dmEkYenile();
  });
  dmFormu.addEventListener("submit", e => {
    e.preventDefault();
    if (!aktifDmKisi) { uyari("Alıcı seç", "Soldan bir geliştirici seç ya da yeni görüşme başlat."); return; }
    const ben = (kullanici() || dmBenInput.value).trim();
    const metin = dmFormu.metin.value.trim();
    if (!ben || (!metin && !dmGorsel && !dmOyunId)) return;
    if (!IV.hizSiniri("dm", 1500)) return;
    const tum = dmGetir();
    const kod = dmKodu(ben, aktifDmKisi);
    if (!Array.isArray(tum[kod])) tum[kod] = [];
    tum[kod].push({ id: "dm" + Date.now(), gonderen: ben, alici: aktifDmKisi, metin, gorsel: dmGorsel || "", oyunId: dmOyunId || "", tarih: Date.now() });
    if (tum[kod].length > 80) tum[kod] = tum[kod].slice(-80);
    IV.yaz(DM_ANAHTAR, tum);
    if (IV.bildirimEkle && IV.hesapBul(aktifDmKisi)) IV.bildirimEkle(aktifDmKisi, ben + " sana geliştirici ağı üzerinden DM gönderdi.");
    if (IV.ses) IV.ses("bildirim");
    dmGorsel = ""; dmOyunId = ""; dmEkYenile(); dmFormu.metin.value = "";
    dmListeCiz(); dmAkisCiz();
  });


  /* =====================================================================
     4) INSTAGRAM TARZI İLETİŞİM VİTRİNİ & DM FORMU (v19)
  ===================================================================== */
  const ILETISIM_ANAHTAR = "indieverse_iletisim_mesajlari";
  const igBolumKartlar = document.getElementById("igBolumKartlar");
  const igBolumDm = document.getElementById("igBolumDm");
  const igTabKartlar = document.getElementById("igTabKartlar");
  const igTabDm = document.getElementById("igTabDm");
  const igDmFormu = document.getElementById("igDmFormu");
  const igDmAd = document.getElementById("igDmAd");
  const igGonderilenler = document.getElementById("igGonderilenler");

  document.querySelectorAll("[data-ig-ikon]").forEach(el => {
    const ad = el.getAttribute("data-ig-ikon");
    const boyut = el.classList.contains("ig-kart-ikon") ? 26 : 24;
    el.innerHTML = IV.ikon(ad, boyut);
  });

  function igSekmeGec(sekme) {
    if (!igBolumKartlar || !igBolumDm) return;
    const dmMi = sekme === "dm";
    igBolumKartlar.hidden = dmMi;
    igBolumDm.hidden = !dmMi;
    if (igTabKartlar) igTabKartlar.classList.toggle("aktif", !dmMi);
    if (igTabDm) igTabDm.classList.toggle("aktif", dmMi);
    if (dmMi && igDmFormu) {
      const hedef = igDmAd && !igDmAd.readOnly && !igDmAd.value ? igDmAd : document.getElementById("igDmMesaj");
      if (hedef) setTimeout(() => hedef.focus(), 60);
    }
  }

  function iletisimMesajlariGetir() {
    const liste = IV.oku(ILETISIM_ANAHTAR, []);
    return Array.isArray(liste) ? liste : [];
  }

  function iletisimCiz() {
    const oyunSayiEl = document.getElementById("igOyunSayi");
    if (oyunSayiEl) oyunSayiEl.textContent = String(IV.oyunlariGetir().length);
    adAlani(igDmAd);
    if (!igGonderilenler) return;
    const liste = iletisimMesajlariGetir();
    if (!liste.length) {
      igGonderilenler.innerHTML = "";
      return;
    }
    igGonderilenler.innerHTML = '<h5>Gönderilen İletişim Mesajları (' + liste.length + ')</h5>' +
      liste.slice().reverse().slice(0, 12).map(m => (
        '<div class="ig-mesaj-kart">' +
          '<div class="ig-mesaj-ust">' +
            '<b>' + IV.temiz(m.ad) + '</b>' +
            '<span class="etiket">' + IV.temiz(m.konu || "Mesaj") + '</span>' +
            '<small>' + saat(m.tarih) + '</small>' +
            '<button type="button" class="mesaj-btn" data-ig-sil="' + IV.temiz(m.id) + '" title="Sil">' + IV.ikon("sil", 13) + '</button>' +
          '</div>' +
          '<p>' + IV.temiz(m.mesaj) + '</p>' +
          '<small class="ig-mesaj-eposta">' + IV.temiz(m.eposta || "") + '</small>' +
        '</div>'
      )).join("");
  }

  const agModIletisimEl = document.getElementById("agModIletisim");
  if (agModIletisimEl) {
    agModIletisimEl.addEventListener("click", e => {
      const sekBtn = e.target.closest("[data-ig-sekme]");
      if (sekBtn) { igSekmeGec(sekBtn.getAttribute("data-ig-sekme")); return; }
      const aksBtn = e.target.closest("[data-ig-aksiyon]");
      if (aksBtn) {
        const a = aksBtn.getAttribute("data-ig-aksiyon");
        if (a === "dmForm") igSekmeGec("dm");
        else if (a === "agDm") modaGec("dm");
        else if (a === "odalar") modaGec("odalar");
        else if (a === "ilanlar") modaGec("ilanlar");
        return;
      }
      const silBtn = e.target.closest("[data-ig-sil]");
      if (silBtn) {
        const sid = silBtn.getAttribute("data-ig-sil");
        const yeni = iletisimMesajlariGetir().filter(x => x.id !== sid);
        IV.yaz(ILETISIM_ANAHTAR, yeni);
        iletisimCiz();
      }
    });
  }

  const igMesajAcBtn = document.getElementById("igMesajAcBtn");
  if (igMesajAcBtn) igMesajAcBtn.addEventListener("click", () => igSekmeGec("dm"));

  if (igDmFormu) {
    igDmFormu.addEventListener("submit", e => {
      e.preventDefault();
      const ad = (kullanici() || igDmFormu.ad.value).trim();
      const eposta = igDmFormu.eposta.value.trim();
      const konu = igDmFormu.konu.value || "Mesaj";
      const mesaj = igDmFormu.mesaj.value.trim();
      if (!ad || !eposta || !mesaj) return;
      if (!IV.hizSiniri("iletisim", 2000)) return;
      const liste = iletisimMesajlariGetir();
      liste.push({ id: "im" + Date.now(), ad, eposta, konu, mesaj, tarih: Date.now() });
      IV.yaz(ILETISIM_ANAHTAR, liste.slice(-40));
      if (IV.ses) IV.ses("bildirim");
      IV.bildir("<b>Mesajın iletildi!</b><span>En kısa sürede dönüş yapılacak.</span>", "basari");
      igDmFormu.mesaj.value = "";
      iletisimCiz();
    });
  }

  function hashKontrol() {
    const h = (location.hash || "").replace("#", "").toLowerCase();
    if (h === "iletisim" || h === "dm" || h === "odalar" || h === "ilanlar") modaGec(h);
  }
  window.addEventListener("hashchange", hashKontrol);

  adAlani(sohbetFormu.kisi);
  adAlani(ilanFormu.kisi);
  adAlani(dmBenInput);
  listeleriDoldur();
  ilanCiz();
  sohbetCiz();
  dmSayacGuncelle();

  window.addEventListener("storage", e => {
    if (!e.key || e.key === SOHBET) sohbetCiz();
    if (!e.key || e.key === ILAN) ilanCiz();
    if (!e.key || e.key === DM_ANAHTAR) { dmListeCiz(); dmAkisCiz(); }
  });
  document.addEventListener("oturumDegisti", () => {
    adAlani(sohbetFormu.kisi); adAlani(ilanFormu.kisi); adAlani(dmBenInput);
    listeleriDoldur(); ilanCiz(); sohbetCiz(); dmListeCiz(); dmAkisCiz(); iletisimCiz();
  });
})();
