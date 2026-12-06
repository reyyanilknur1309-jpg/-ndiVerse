/* ================= Topluluk: Modern Paylaşım Akışı (v16) =================
   - 24 saatlik Anlık Hikâye Şeridi (Instagram tarzı tam ekran izleyici)
   - Görsel yükleme (Canvas sıkıştırma), YouTube video gömme, Canlı Anket (Poll)
   - Alıntıla / Yeniden Paylaş (X tarzı), Kaydet (Yer İmleri), #etiket, @mention, ||spoiler||
   - 4 suluboya sticker tepki, alt yanıtlar, Bugünün Sorusu, Bildirimler, Haftanın Liderleri
========================================================================== */
(function () {
  const ANAHTAR = "indieverse_gonderiler";
  const AD_ANAHTAR = "indieverse_ad";
  const HIKAYE_ANAHTAR = "indieverse_hikayeler";
  const YERIMI_ANAHTAR = "indieverse_yer_imleri";
  const ben = IV.oyuncuId();
  const EMOJILER = ["kalp", "ates", "parilti", "ejder"];
  const TEPKI_AD = { kalp: "Su Kalbi", ates: "Ejder Alevi", parilti: "Kristal Yıldız", ejder: "Su Ejderi" };
  const SAYFA = 8;
  const YIRMIDORT_SAAT = 24 * 60 * 60 * 1000;

  const form = document.getElementById("gonderiFormu");
  const puanAlani = document.getElementById("puanAlani");
  const oyunListesi = document.getElementById("oyunListesi");
  const akis = document.getElementById("akis");
  const sekmeler = document.getElementById("sekmeler");
  const arama = document.getElementById("akisArama");
  const etiketBulutu = document.getElementById("etiketBulutu");
  const enIyiler = document.getElementById("enIyiler");
  const istatistik = document.getElementById("istatistik");
  const yan = document.querySelector(".yan-kolon");

  let aktifSekme = "akis";
  let gorunen = SAYFA;
  const acikYorumlar = new Set();
  const yanitHedef = {};
  let secilenGorsel = "";
  let alintiHedef = null;
  let hikayeGorsel = "";

  const kullanici = () => IV.oturum();
  const kimlik = () => IV.kimlikAnahtari();
  const kayitliAd = () => kullanici() || IV.oku(AD_ANAHTAR, "");
  const benimMi = g => (kullanici() && IV.kucuk(g.kisi) === IV.kucuk(kullanici())) || g.sahip === ben;

  /* ---------- Araç İkonları ---------- */
  document.getElementById("hGorselIkon").innerHTML = IV.ikon("resim", 14);
  document.getElementById("gGorselIkon").innerHTML = IV.ikon("resim", 15);
  document.getElementById("gVideoBtn").innerHTML = IV.ikon("video", 15) + " YouTube";
  document.getElementById("gAnketBtn").innerHTML = IV.ikon("anket", 15) + " Canlı Anket";

  /* ---------- Yardımcılar ---------- */
  function normalle(g) {
    if (!g.tepkiler) g.tepkiler = { kalp: Array.isArray(g.begenenler) ? g.begenenler.slice() : [] };
    delete g.begenenler;
    if (!Array.isArray(g.yorumlar)) g.yorumlar = [];
    return g;
  }
  function getir() {
    const v = IV.oku(ANAHTAR, null);
    return Array.isArray(v) ? v.map(normalle) : [];
  }
  function kaydet(l) { IV.yaz(ANAHTAR, l); }

  function yerImleri() {
    const tum = IV.oku(YERIMI_ANAHTAR, {});
    return Array.isArray(tum[kimlik()]) ? tum[kimlik()] : [];
  }
  function yerImiDegistir(id) {
    const tum = IV.oku(YERIMI_ANAHTAR, {});
    const k = kimlik();
    if (!Array.isArray(tum[k])) tum[k] = [];
    const idx = tum[k].indexOf(id);
    if (idx === -1) tum[k].push(id);
    else tum[k].splice(idx, 1);
    IV.yaz(YERIMI_ANAHTAR, tum);
  }

  function zamanOnce(ts) {
    const dk = Math.floor((Date.now() - ts) / 60000);
    if (dk < 1) return "şimdi";
    if (dk < 60) return dk + " dk önce";
    const sa = Math.floor(dk / 60);
    if (sa < 24) return sa + " sa önce";
    return Math.floor(sa / 24) + " gün önce";
  }
  function renk(ad) {
    let h = 0;
    for (const c of String(ad || "u")) h = (h * 31 + c.charCodeAt(0)) % 360;
    return "hsl(" + h + ", 62%, 44%)";
  }
  function youtubeIdBul(url) {
    const u = String(url || "").trim();
    if (!u) return "";
    const m = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : "";
  }
  function metinHtml(m) {
    const temiz = IV.temiz(m)
      .replace(/#([a-zA-Z0-9_çğıöşüÇĞİÖŞÜ]+)/g, '<button type="button" class="etiket-link" data-etiket="$1">#$1</button>')
      .replace(/@([a-zA-Z0-9_çğıöşüÇĞİÖŞÜ]+)/g, '<span class="bahset">@$1</span>');
    return IV.spoilerHtml ? IV.spoilerHtml(temiz) : temiz;
  }
  function uyari(baslik, metin) {
    IV.bildir("<b>" + IV.temiz(baslik) + "</b><span>" + IV.temiz(metin) + "</span>", "bilgi");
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

  /* =====================================================================
     1) 24 SAATLİK ANLIK HİKÂYE ŞERİDİ
  ===================================================================== */
  const hikayeSeridi = document.getElementById("hikayeSeridi");
  const hikayeFormu = document.getElementById("hikayeFormu");
  const hKisi = document.getElementById("hKisi");
  const hMetin = document.getElementById("hMetin");
  const hGorselDurum = document.getElementById("hGorselDurum");

  function hikayeleriGetir() {
    const simdi = Date.now();
    const l = IV.oku(HIKAYE_ANAHTAR, []);
    if (!Array.isArray(l)) return [];
    return l.filter(h => h && (simdi - h.tarih) < YIRMIDORT_SAAT);
  }

  function hikayeCiz() {
    const liste = hikayeleriGetir();
    const ekleBtn =
      '<button type="button" class="hikaye-halka ekle" id="hikayeEkleBtn">' +
        '<span class="hikaye-daire">' + IV.ikon("hikaye", 24) + '</span>' +
        '<small>Hikâye Ekle</small>' +
      '</button>';
    const kartlar = liste.map(h => {
      const sv = IV.yazarRozet ? IV.yazarRozet(h.kisi) : null;
      const icerik = h.gorsel
        ? '<img src="' + h.gorsel + '" alt="' + IV.temiz(h.kisi) + '">'
        : '<span class="hikaye-harf" style="background:' + renk(h.kisi) + '">' + IV.temiz(h.kisi.charAt(0).toUpperCase()) + '</span>';
      return '<button type="button" class="hikaye-halka" data-hikaye-id="' + h.id + '">' +
        '<span class="hikaye-daire dolu">' + icerik + '</span>' +
        '<small>' + IV.temiz(h.kisi) + (sv ? '' : '') + '</small>' +
      '</button>';
    }).join("");
    hikayeSeridi.innerHTML = ekleBtn + (kartlar || '<span class="hikaye-bos-not">İlk 24 saatlik oyun anını veya geliştirici durumunu paylaş!</span>');
  }

  function hikayeIzle(id) {
    const liste = hikayeleriGetir();
    let idx = liste.findIndex(h => h.id === id);
    if (idx === -1) return;

    const eski = document.getElementById("ivHikayeIzleyici");
    if (eski) eski.remove();
    const kap = document.createElement("div");
    kap.id = "ivHikayeIzleyici";
    kap.className = "hikaye-modal";

    function goster() {
      const h = liste[idx];
      if (!h) { kap.remove(); return; }
      const sv = IV.yazarRozet ? IV.yazarRozet(h.kisi) : null;
      const rozet = sv ? '<img class="yazar-rozet" src="' + IV.rozetUrl(sv, true) + '" alt="' + IV.temiz(sv.ad) + '">' : "";
      const benim = (kullanici() && IV.kucuk(h.kisi) === IV.kucuk(kullanici())) || h.sahip === ben;
      kap.innerHTML =
        '<div class="hikaye-kart">' +
          '<div class="hikaye-ilerleme">' + liste.map((_, i) => '<span class="' + (i <= idx ? 'dolu' : '') + '"></span>').join("") + '</div>' +
          '<div class="hikaye-kart-ust">' +
            '<span class="avatar" style="background:' + renk(h.kisi) + '">' + IV.temiz(h.kisi.charAt(0).toUpperCase()) + '</span>' +
            '<div><b>' + IV.temiz(h.kisi) + '</b> ' + rozet + '<small>' + zamanOnce(h.tarih) + '</small></div>' +
            '<div class="hikaye-kart-islem">' +
              (benim ? '<button type="button" class="hikaye-sil" data-sil="' + h.id + '">' + IV.ikon("sil", 15) + '</button>' : '') +
              '<button type="button" class="hikaye-kapat">' + IV.ikon("kapat", 18) + '</button>' +
            '</div>' +
          '</div>' +
          (h.gorsel ? '<img class="hikaye-foto" src="' + h.gorsel + '" alt="Hikâye görseli">' : '') +
          '<p class="hikaye-yazi">' + IV.temiz(h.metin) + '</p>' +
          '<div class="hikaye-gecis">' +
            '<button type="button" class="ikincil" data-yon="-1"' + (idx === 0 ? ' disabled' : '') + '>Önceki</button>' +
            '<button type="button" class="ikincil" data-yon="1">' + (idx === liste.length - 1 ? 'Kapat' : 'Sonraki') + '</button>' +
          '</div>' +
        '</div>';
    }

    kap.addEventListener("click", e => {
      if (e.target === kap || e.target.closest(".hikaye-kapat")) { kap.remove(); return; }
      const sil = e.target.closest(".hikaye-sil");
      if (sil) {
        const kalan = hikayeleriGetir().filter(x => x.id !== sil.dataset.sil);
        IV.yaz(HIKAYE_ANAHTAR, kalan);
        kap.remove();
        hikayeCiz();
        return;
      }
      const yon = e.target.closest("[data-yon]");
      if (yon) {
        idx += Number(yon.dataset.yon);
        if (idx < 0 || idx >= liste.length) kap.remove();
        else goster();
      }
    });

    goster();
    document.body.appendChild(kap);
  }

  hikayeSeridi.addEventListener("click", e => {
    if (e.target.closest("#hikayeEkleBtn")) {
      hikayeFormu.hidden = !hikayeFormu.hidden;
      if (!hikayeFormu.hidden) {
        const me = kayitliAd();
        if (me) { hKisi.value = me; hKisi.readOnly = Boolean(kullanici()); }
        hMetin.focus();
      }
      return;
    }
    const hBtn = e.target.closest("[data-hikaye-id]");
    if (hBtn) hikayeIzle(hBtn.dataset.hikayeId);
  });

  document.getElementById("hIptalBtn").addEventListener("click", () => {
    hikayeFormu.hidden = true;
    hikayeGorsel = "";
    hGorselDurum.textContent = "";
  });

  document.getElementById("hGorselInput").addEventListener("change", async e => {
    const dosya = e.target.files && e.target.files[0];
    if (!dosya) return;
    try {
      hikayeGorsel = await IV.gorselSikistir(dosya, 540, 0.78);
      hGorselDurum.textContent = "Görsel hazır";
    } catch (err) {
      uyari("Görsel yüklenemedi", "Geçerli bir resim dosyası seç.");
    }
    e.target.value = "";
  });

  hikayeFormu.addEventListener("submit", e => {
    e.preventDefault();
    const kisi = (kullanici() || hKisi.value).trim();
    const metin = hMetin.value.trim();
    if (!kisi || !metin) return;
    const liste = hikayeleriGetir();
    liste.unshift({ id: "h" + Date.now(), kisi, metin, gorsel: hikayeGorsel || "", sahip: ben, tarih: Date.now() });
    IV.yaz(HIKAYE_ANAHTAR, liste.slice(0, 30));
    if (IV.ses) IV.ses("basari");
    IV.xpKazan("paylasim", "hikaye-" + Date.now());
    hikayeGorsel = "";
    hMetin.value = "";
    hGorselDurum.textContent = "";
    hikayeFormu.hidden = true;
    hikayeCiz();
  });

  /* =====================================================================
     2) GÖNDERİ OLUŞTURMA ARAÇLARI (GÖRSEL, YOUTUBE, ANKET, ALINTI)
  ===================================================================== */
  const gGorselOnizleme = document.getElementById("gGorselOnizleme");
  const gVideoKutu = document.getElementById("gVideoKutu");
  const gAnketKutu = document.getElementById("gAnketKutu");
  const alintiOnizleme = document.getElementById("alintiOnizleme");

  function gorselOnizlemeCiz() {
    if (!secilenGorsel) { gGorselOnizleme.hidden = true; gGorselOnizleme.innerHTML = ""; return; }
    gGorselOnizleme.hidden = false;
    gGorselOnizleme.innerHTML =
      '<span class="ek-chip"><img src="' + secilenGorsel + '" alt="Önizleme"> Görsel eklendi ' +
      '<button type="button" id="gGorselSil" aria-label="Kaldır">' + IV.ikon("kapat", 12) + '</button></span>';
    document.getElementById("gGorselSil").onclick = () => { secilenGorsel = ""; gorselOnizlemeCiz(); };
  }

  function alintiOnizlemeCiz() {
    if (!alintiHedef) { alintiOnizleme.hidden = true; alintiOnizleme.innerHTML = ""; return; }
    alintiOnizleme.hidden = false;
    alintiOnizleme.innerHTML =
      '<div>' + IV.ikon("alinti", 14) + ' <b>' + IV.temiz(alintiHedef.kisi) + '</b> gönderisini alıntılıyorsun: “' +
      IV.temiz(alintiHedef.metin.slice(0, 80)) + '”</div>' +
      '<button type="button" id="alintiIptal" class="ikincil">İptal</button>';
    document.getElementById("alintiIptal").onclick = () => { alintiHedef = null; alintiOnizlemeCiz(); };
  }

  document.getElementById("gGorselInput").addEventListener("change", async e => {
    const dosya = e.target.files && e.target.files[0];
    if (!dosya) return;
    try {
      secilenGorsel = await IV.gorselSikistir(dosya, 640, 0.78);
      gorselOnizlemeCiz();
    } catch (err) {
      uyari("Görsel yüklenemedi", "Geçerli bir resim dosyası seç.");
    }
    e.target.value = "";
  });

  document.getElementById("gVideoBtn").addEventListener("click", () => {
    gVideoKutu.hidden = !gVideoKutu.hidden;
    if (!gVideoKutu.hidden) document.getElementById("gVideoUrl").focus();
  });

  document.getElementById("gAnketBtn").addEventListener("click", () => {
    gAnketKutu.hidden = !gAnketKutu.hidden;
    if (!gAnketKutu.hidden) gAnketKutu.querySelector(".anket-sec-input").focus();
  });

  /* ---------- Sekme & Yan Kolon (Takip, Bildirimler, Liderler) ---------- */
  const takipSekme = document.createElement("button");
  takipSekme.type = "button";
  takipSekme.className = "sekme";
  takipSekme.dataset.sekme = "takip";
  takipSekme.textContent = "Takip ettiklerim";
  sekmeler.appendChild(takipSekme);

  function sekmeyiSec(ad) {
    aktifSekme = ad;
    gorunen = SAYFA;
    sekmeler.querySelectorAll(".sekme").forEach(b => b.classList.toggle("aktif", b.dataset.sekme === ad));
    cizAkis();
  }

  const bildirimKutu = document.createElement("div");
  bildirimKutu.className = "yan-kutu";
  bildirimKutu.id = "bildirimKutu";
  const liderKutu = document.createElement("div");
  liderKutu.className = "yan-kutu";
  liderKutu.id = "liderKutu";
  yan.insertBefore(bildirimKutu, yan.firstChild);
  yan.appendChild(liderKutu);

  /* =====================================================================
     3) GÖNDERİ KARTI & CANLI ANKET ÇİZİMİ
  ===================================================================== */
  function anketHtml(g) {
    if (!g.anket || !Array.isArray(g.anket.secenekler) || g.anket.secenekler.length < 2) return "";
    const k = kimlik();
    const oylar = g.anket.oylar || {};
    const toplam = Object.keys(oylar).length;
    const benimSecim = oylar[k];
    return '<div class="anket-kutu">' +
      g.anket.secenekler.map((metin, idx) => {
        const adet = Object.values(oylar).filter(v => v === idx).length;
        const yuzde = toplam ? Math.round((adet / toplam) * 100) : 0;
        const secili = benimSecim === idx ? " secili" : "";
        return '<button type="button" class="anket-secenek' + secili + '" data-anket-oy="' + idx + '">' +
          '<span class="anket-dolgu" style="width:' + yuzde + '%"></span>' +
          '<span class="anket-yazi">' + IV.temiz(metin) + '</span>' +
          '<span class="anket-oran">' + (toplam ? yuzde + '% (' + adet + ')' : 'Oy ver') + '</span>' +
        '</button>';
      }).join("") +
      '<small class="anket-toplam">' + toplam + ' oy kullanıldı</small>' +
    '</div>';
  }

  function yorumHtml(g) {
    const tek = (y, alt) =>
      '<div class="yorum-satir ' + (alt ? 'alt' : '') + '">' +
        '<b>' + IV.temiz(y.kisi) + '</b> <span class="zaman">' + zamanOnce(y.tarih) + '</span>' +
        '<p>' + metinHtml(y.metin) + '</p>' +
        (!alt ? '<button type="button" class="yanit-ac" data-yanitla="' + y.id + '" data-kisi="' + IV.temiz(y.kisi) + '">Yanıtla</button>' : '') +
      '</div>';
    const ust = g.yorumlar.filter(y => !y.ust);
    return ust.map(y => tek(y, false) + g.yorumlar.filter(a => a.ust === y.id).map(a => tek(a, true)).join("")).join("");
  }

  function kartHtml(g) {
    const k = kimlik();
    const etiketler = { yorum: "Oyuna Yorum", oneri: "Oyun Önerisi", tartisma: "Gündem Tartışması", paylasim: "Paylaşım" };
    const yildiz = g.puan ? '<span class="gonderi-puan">' + IV.ikon("yildiz", 13) + ' ' + g.puan + '/5</span>' : "";
    const oyun = g.oyun ? '<span class="etiket">' + IV.ikon("oyun", 12) + ' ' + IV.temiz(g.oyun) + '</span>' : "";
    const oyunK = IV.oyunlariGetir().find(o => IV.kucuk(o.ad) === IV.kucuk(g.oyun));
    const oyunLink = oyunK ? '<a class="etiket" href="oyun.html?id=' + encodeURIComponent(oyunK.id) + '">' + IV.ikon("oyun", 12) + ' ' + IV.temiz(oyunK.ad) + '</a>' : oyun;
    const acik = acikYorumlar.has(g.id);
    const kayitli = yerImleri().includes(g.id);

    const sv = IV.yazarRozet(g.kisi);
    const rozet = sv ? '<img class="yazar-rozet" src="' + IV.rozetUrl(sv, true) + '" alt="' + IV.temiz(sv.ad) + '" title="' + IV.temiz(sv.ad) + '">' : "";
    const unvan = IV.unvanGetir && IV.ayricalikDurumu && IV.ayricalikDurumu(g.kisi).unvanAcik ? IV.unvanGetir(g.kisi) : "";
    const unvanHtml = unvan ? '<span class="yazar-unvan">' + IV.temiz(unvan) + '</span>' : "";
    const me = kullanici();
    const takipEdiyorum = me && IV.takipEdilenler(me).includes(IV.kucuk(g.kisi));
    const takipBtn = (me && IV.kucuk(me) !== IV.kucuk(g.kisi) && IV.hesapBul(g.kisi))
      ? '<button type="button" class="takip-btn ' + (takipEdiyorum ? 'takipte' : '') + '" data-takip="' + IV.temiz(g.kisi) + '">' + (takipEdiyorum ? 'Takipte' : '+ Takip et') + '</button>'
      : "";
    const uyum = (me && IV.kucuk(me) !== IV.kucuk(g.kisi) && IV.hesapBul(g.kisi) && IV.uyumHesapla) ? IV.uyumHesapla(me, g.kisi) : null;
    const uyumHtml = uyum !== null ? '<span class="uyum-mini" title="Ortak zevk uyumu">%' + uyum + '</span>' : "";

    const tepkiler = EMOJILER.map(ad => {
      const dizi = g.tepkiler[ad] || [];
      const aktif = dizi.includes(k);
      return '<button type="button" class="tepki ' + (aktif ? 'aktif' : '') + '" data-tepki="' + ad + '" title="' + (TEPKI_AD[ad] || ad) + '">' +
        '<img class="sticker-mini" src="img/sticker-' + ad + '.png" alt="' + (TEPKI_AD[ad] || ad) + '">' +
        (dizi.length ? '<span>' + dizi.length + '</span>' : '') + '</button>';
    }).join("");

    const gorselHtml = g.gorsel ? '<div class="gonderi-medya"><img class="gonderi-gorsel" src="' + g.gorsel + '" alt="Paylaşım görseli" data-buyut="1"></div>' : "";
    const videoHtml = g.videoId
      ? '<div class="gonderi-video"><iframe src="https://www.youtube.com/embed/' + IV.temiz(g.videoId) + '" title="YouTube videosu" loading="lazy" allowfullscreen></iframe></div>'
      : "";
    const alintiHtml = g.alinti
      ? '<div class="alinti-kart"><b>' + IV.ikon("alinti", 13) + ' ' + IV.temiz(g.alinti.kisi) + '</b><p>' + IV.temiz(g.alinti.metin) + '</p></div>'
      : "";

    const hedef = yanitHedef[g.id];
    const hedefSatir = hedef
      ? '<div class="yanit-hedef"><b>@' + IV.temiz(hedef.kisi) + '</b> kişisine yanıt <button type="button" class="hedef-iptal">İptal</button></div>'
      : "";

    return '<article class="gonderi" data-id="' + g.id + '">' +
      '<div class="gonderi-ust">' +
        '<div class="avatar" style="background:' + renk(g.kisi) + '">' + IV.temiz(g.kisi.charAt(0).toUpperCase()) + '</div>' +
        '<div class="gonderi-kimlik">' +
          '<button type="button" class="kisi-link" data-profil="' + IV.temiz(g.kisi) + '"><b>' + IV.temiz(g.kisi) + '</b></button> ' + rozet + unvanHtml + uyumHtml + ' ' + takipBtn +
          '<span class="zaman">· ' + zamanOnce(g.tarih) + '</span>' +
          '<div class="gonderi-meta">' +
            '<span class="tur-rozet ' + g.tur + '">' + (etiketler[g.tur] || "Paylaşım") + '</span> ' + oyunLink + ' ' + yildiz +
          '</div>' +
        '</div>' +
        (benimMi(g) ? '<button type="button" class="sil-btn" data-sil="1" title="Sil">' + IV.ikon("sil", 14) + '</button>' : '') +
      '</div>' +
      '<p class="gonderi-metin">' + metinHtml(g.metin) + '</p>' +
      gorselHtml + videoHtml + anketHtml(g) + alintiHtml +
      '<div class="gonderi-alt">' +
        '<div class="tepkiler">' + tepkiler + '</div>' +
        '<button type="button" class="alt-btn" data-alinti="1" title="Alıntıla / Yeniden Paylaş">' + IV.ikon("alinti", 14) + ' Alıntıla</button>' +
        '<button type="button" class="alt-btn ' + (kayitli ? 'aktif' : '') + '" data-kaydet="1" title="Yer imlerine kaydet">' + IV.ikon(kayitli ? "yerImiDolu" : "yerImi", 14) + ' ' + (kayitli ? 'Kaydedildi' : 'Kaydet') + '</button>' +
        '<button type="button" class="alt-btn" data-yorum-ac="1">' + IV.ikon("sohbet", 14) + ' Yorum (' + g.yorumlar.length + ')</button>' +
      '</div>' +
      '<div class="yorum-kutu" ' + (acik ? '' : 'hidden') + '>' +
        '<div class="yorum-liste">' +
          (g.yorumlar.length ? yorumHtml(g) : '<p class="bos">Henüz yorum yok.</p>') +
        '</div>' +
        hedefSatir +
        '<form class="yorum-form">' +
          '<input type="text" name="kisi" placeholder="Adın" value="' + IV.temiz(kayitliAd()) + '" ' + (me ? 'readonly' : '') + ' required maxlength="30">' +
          '<input type="text" name="metin" placeholder="' + (hedef ? '@' + IV.temiz(hedef.kisi) + ' için yanıt...' : 'Yorum yaz...') + '" required maxlength="250">' +
          '<button type="submit">Gönder</button>' +
        '</form>' +
      '</div>' +
    '</article>';
  }

  function filtrele() {
    let l = getir();
    if (aktifSekme === "oneri") l = l.filter(g => g.tur === "oneri");
    else if (aktifSekme === "yorum") l = l.filter(g => g.tur === "yorum");
    else if (aktifSekme === "kayitli") {
      const ym = new Set(yerImleri());
      l = l.filter(g => ym.has(g.id));
    } else if (aktifSekme === "takip") {
      const me = kullanici();
      const t = me ? IV.takipEdilenler(me) : [];
      l = l.filter(g => t.includes(IV.kucuk(g.kisi)));
    } else if (aktifSekme === "populer") {
      const top = g => Object.values(g.tepkiler).reduce((s, a) => s + a.length, 0) + g.yorumlar.length;
      l.sort((a, b) => top(b) - top(a) || b.tarih - a.tarih);
    }
    const q = IV.kucuk(arama.value.trim());
    if (q) l = l.filter(g => IV.kucuk(g.kisi + " " + g.oyun + " " + g.metin).includes(q));
    return l;
  }

  function bosMesaj() {
    if (aktifSekme === "takip") {
      return kullanici()
        ? '<p class="bos">Takip ettiğin kişilerin henüz paylaşımı yok. Birini "+ Takip et" ile takip edebilirsin.</p>'
        : '<p class="bos">Takip akışı için <a href="uye.html">giriş yap</a>.</p>';
    }
    if (aktifSekme === "kayitli") {
      return '<p class="bos">Henüz kaydettiğin bir gönderi yok. Beğendiğin paylaşımlardaki "Kaydet" butonuna basabilirsin.</p>';
    }
    return '<p class="bos">Bu filtrede gönderi bulunamadı. İlk paylaşımı, anketi veya videoyu sen ekle!</p>';
  }

  function cizAkis() {
    const l = filtrele();
    if (!l.length) { akis.innerHTML = bosMesaj(); return; }
    const parca = l.slice(0, gorunen);
    akis.innerHTML = parca.map(kartHtml).join("") +
      (l.length > gorunen ? '<button type="button" class="daha-fazla" id="dahaFazla">Daha fazla göster (' + (l.length - gorunen) + ')</button>' : '');
  }

  function cizBildirim() {
    const me = kullanici();
    if (!me) { bildirimKutu.hidden = true; return; }
    bildirimKutu.hidden = false;
    const l = IV.bildirimler(me);
    const okunmamis = l.filter(b => !b.okundu).length;
    bildirimKutu.innerHTML =
      '<h3>Bildirimler ' + (okunmamis ? '<span class="bildirim-sayi">' + okunmamis + '</span>' : '') + '</h3>' +
      (l.length
        ? '<ul class="bildirim-liste">' + l.slice(0, 6).map(b =>
            '<li class="' + (b.okundu ? '' : 'yeni') + '">' + IV.temiz(b.metin) + ' <span>' + zamanOnce(b.tarih) + '</span></li>'
          ).join("") + '</ul>' + (okunmamis ? '<button type="button" class="ikincil tam" id="okunduBtn">Tümünü okundu yap</button>' : '')
        : '<p class="bos">Henüz bildirim yok.</p>');
  }

  function cizLider() {
    const l = IV.liderler(5);
    liderKutu.innerHTML = '<h3>Haftanın Liderleri</h3>' +
      (l.length
        ? '<ol class="en-iyiler">' + l.map(u =>
            '<li><span class="lider-ad"><img class="yazar-rozet" src="' + IV.rozetUrl(u.sv, true) + '" alt="' + IV.temiz(u.sv.ad) + '"> ' + IV.temiz(u.kullanici) + '</span><b>' + u.haftalik + ' XP</b></li>'
          ).join("") + '</ol>'
        : '<p class="bos">Haftalık sıralama ilk etkileşimlerle açılır.</p>');
  }

  function cizYan() {
    const l = getir();
    const sayac = {};
    l.forEach(g => {
      const m = (g.metin + " " + g.yorumlar.map(y => y.metin).join(" ")).match(/#[a-zA-Z0-9_çğıöşüÇĞİÖŞÜ]+/g);
      if (m) m.forEach(t => { const k = IV.kucuk(t); sayac[k] = (sayac[k] || 0) + 1; });
    });
    const sirali = Object.entries(sayac).sort((a, b) => b[1] - a[1]).slice(0, 10);
    etiketBulutu.innerHTML = sirali.length
      ? sirali.map(([t, s]) => '<button type="button" class="etiket-btn" data-etiket="' + IV.temiz(t.slice(1)) + '">' + IV.temiz(t) + ' (' + s + ')</button>').join("")
      : '<span class="bos">Henüz etiket yok.</span>';

    const oyunlar = IV.oyunlariGetir();
    const C = IV.genelOrtalama(oyunlar);
    const iyi = oyunlar.filter(o => IV.ortalama(o).adet > 0)
      .sort((a, b) => IV.agirlikliPuan(b, C) - IV.agirlikliPuan(a, C)).slice(0, 5);
    enIyiler.innerHTML = iyi.length
      ? iyi.map(o => {
          const { ort, adet } = IV.ortalama(o);
          return '<li><a href="oyun.html?id=' + encodeURIComponent(o.id) + '">' + IV.temiz(o.ad) + '</a> <span>' + ort.toFixed(1) + ' (' + adet + ')</span></li>';
        }).join("")
      : '<li class="bos">Henüz oylanmış oyun yok.</li>';

    const yorumSayi = l.reduce((s, g) => s + g.yorumlar.length, 0);
    const tepkiSayi = l.reduce((s, g) => s + Object.values(g.tepkiler).reduce((a, b) => a + b.length, 0), 0);
    istatistik.innerHTML = '<b>' + l.length + '</b> gönderi · <b>' + hikayeleriGetir().length + '</b> aktif hikâye · <b>' + yorumSayi + '</b> yorum · <b>' + tepkiSayi + '</b> tepki';

    cizBildirim();
    cizLider();
  }

  function ciz() { hikayeCiz(); cizAkis(); cizYan(); }

  function oyunListesiDoldur() {
    oyunListesi.innerHTML = IV.oyunlariGetir().map(o => '<option value="' + IV.temiz(o.ad) + '">').join("");
  }

  form.tur.addEventListener("change", () => {
    puanAlani.style.display = form.tur.value === "yorum" ? "" : "none";
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!IV.hizSiniri("gonderi", 4000)) { uyari("Biraz yavaş", "Yeni paylaşım için birkaç saniye bekle."); return; }
    const kisi = (kullanici() || form.kisi.value).trim();
    const tur = form.tur.value;
    const oyun = form.oyun.value.trim();
    const puan = tur === "yorum" ? Number(form.puan.value) : 0;
    const metin = form.metin.value.trim();
    if (!kisi || !metin) return;

    const videoId = !gVideoKutu.hidden ? youtubeIdBul(document.getElementById("gVideoUrl").value) : "";
    if (!gVideoKutu.hidden && document.getElementById("gVideoUrl").value.trim() && !videoId) {
      uyari("Geçersiz YouTube linki", "Geçerli bir youtube.com veya youtu.be adresi yapıştır.");
      return;
    }

    let anket = null;
    if (!gAnketKutu.hidden) {
      const secenekler = Array.from(gAnketKutu.querySelectorAll(".anket-sec-input"))
        .map(i => i.value.trim()).filter(Boolean);
      if (secenekler.length >= 2) anket = { secenekler, oylar: {} };
    }

    if (!kullanici()) IV.yaz(AD_ANAHTAR, kisi);
    const l = getir();
    const gId = "p" + Date.now();
    l.unshift({
      id: gId, kisi, tur, oyun, puan, metin,
      gorsel: secilenGorsel || "",
      videoId: videoId || "",
      anket,
      alinti: alintiHedef ? { kisi: alintiHedef.kisi, metin: alintiHedef.metin.slice(0, 140) } : null,
      sahip: ben, tarih: Date.now(), tepkiler: { kalp: [] }, yorumlar: []
    });
    kaydet(l);

    if (IV.ses) IV.ses("basari");
    IV.xpKazan("paylasim", gId);

    const bahsedilen = metin.match(/@([a-zA-Z0-9_çğıöşüÇĞİÖŞÜ]+)/g);
    if (bahsedilen) {
      [...new Set(bahsedilen.map(b => b.slice(1)))].forEach(hedef => {
        if (IV.kucuk(hedef) !== IV.kucuk(kisi) && IV.hesapBul(hedef)) {
          IV.bildirimEkle(hedef, kisi + " bir paylaşımda senden bahsetti.");
        }
      });
    }

    if (tur === "yorum" && oyun && puan) {
      const oyunlar = IV.oyunlariGetir();
      const o = oyunlar.find(x => IV.kucuk(x.ad) === IV.kucuk(oyun));
      if (o) {
        if (!o.oylar) o.oylar = {};
        o.oylar[kimlik()] = puan;
        if (!o.yorumlar) o.yorumlar = [];
        o.yorumlar.unshift({ kisi, metin, tarih: Date.now() });
        IV.oyunlariKaydet(oyunlar);
        IV.xpKazan("oy", o.id);
      }
    }

    form.metin.value = "";
    form.oyun.value = "";
    secilenGorsel = "";
    alintiHedef = null;
    gorselOnizlemeCiz();
    alintiOnizlemeCiz();
    document.getElementById("gVideoUrl").value = "";
    gVideoKutu.hidden = true;
    gAnketKutu.querySelectorAll(".anket-sec-input").forEach(i => { i.value = ""; });
    gAnketKutu.hidden = true;
    sekmeyiSec("akis");
    cizYan();
  });

  function etiketeGit(e) {
    const btn = e.target.closest("[data-etiket]");
    if (!btn) return;
    arama.value = "#" + btn.dataset.etiket;
    sekmeyiSec("akis");
  }

  akis.addEventListener("click", async e => {
    const img = e.target.closest("img[data-buyut]");
    if (img) { gorselBuyut(img.src); return; }

    const sp = e.target.closest(".spoiler");
    if (sp) { sp.classList.toggle("acik"); return; }

    const pr = e.target.closest(".kisi-link[data-profil]");
    if (pr && typeof IV.miniProfilAc === "function") { IV.miniProfilAc(pr.dataset.profil); return; }

    if (e.target.id === "dahaFazla") { gorunen += SAYFA; cizAkis(); return; }
    if (e.target.closest("[data-etiket]")) { etiketeGit(e); return; }

    const takip = e.target.closest("[data-takip]");
    if (takip) {
      const me = kullanici();
      if (!me) { uyari("Üye girişi gerekli", "Takip etmek için giriş yapmalısın."); return; }
      IV.takipDegistir(me, takip.dataset.takip);
      cizAkis();
      return;
    }

    const kart = e.target.closest(".gonderi");
    if (!kart) return;
    const id = kart.dataset.id;
    const l = getir();
    const g = l.find(x => x.id === id);
    if (!g) return;

    const anketBtn = e.target.closest("[data-anket-oy]");
    if (anketBtn && g.anket) {
      const idx = Number(anketBtn.dataset.anketOy);
      if (!g.anket.oylar) g.anket.oylar = {};
      g.anket.oylar[kimlik()] = idx;
      kaydet(l);
      if (IV.ses) IV.ses("tik");
      cizAkis();
      return;
    }

    if (e.target.closest("[data-alinti]")) {
      alintiHedef = { id: g.id, kisi: g.kisi, metin: g.metin };
      alintiOnizlemeCiz();
      form.metin.focus();
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (e.target.closest("[data-kaydet]")) {
      yerImiDegistir(g.id);
      if (IV.ses) IV.ses("tik");
      cizAkis();
      return;
    }

    const tepki = e.target.closest("[data-tepki]");
    if (tepki) {
      const ad = tepki.dataset.tepki;
      const k = kimlik();
      if (!g.tepkiler[ad]) g.tepkiler[ad] = [];
      const i = g.tepkiler[ad].indexOf(k);
      if (i === -1) {
        g.tepkiler[ad].push(k);
        if (IV.ses) IV.ses("tik");
        IV.xpKazan("begeni", g.id + "-" + ad);
        if (IV.kucuk(g.kisi) !== IV.kucuk(kullanici() || "")) {
          IV.bildirimEkle(g.kisi, (kullanici() || "Bir oyuncu") + " paylaşımına tepki verdi.");
        }
      } else {
        g.tepkiler[ad].splice(i, 1);
      }
      kaydet(l); ciz();
      return;
    }

    if (e.target.closest("[data-yorum-ac]")) {
      if (acikYorumlar.has(id)) acikYorumlar.delete(id);
      else acikYorumlar.add(id);
      cizAkis();
      return;
    }

    const yanit = e.target.closest("[data-yanitla]");
    if (yanit) {
      yanitHedef[id] = { id: yanit.dataset.yanitla, kisi: yanit.dataset.kisi };
      acikYorumlar.add(id);
      cizAkis();
      const inp = akis.querySelector('.gonderi[data-id="' + id + '"] .yorum-form input[name="metin"]');
      if (inp) inp.focus();
      return;
    }
    if (e.target.closest(".hedef-iptal")) {
      delete yanitHedef[id];
      cizAkis();
      return;
    }

    if (e.target.closest("[data-sil]") && benimMi(g)) {
      const ok = IV.onay ? await IV.onay("Bu paylaşımı silmek istediğine emin misin?", "Paylaşımı Sil") : confirm("Bu paylaşımı silmek istediğine emin misin?");
      if (!ok) return;
      kaydet(l.filter(x => x.id !== id));
      ciz();
    }
  });

  akis.addEventListener("submit", e => {
    const f = e.target.closest(".yorum-form");
    if (!f) return;
    e.preventDefault();
    if (!IV.hizSiniri("yorum", 2500)) { uyari("Biraz yavaş", "Yeni yorum için birkaç saniye bekle."); return; }
    const id = f.closest(".gonderi").dataset.id;
    const kisi = (kullanici() || f.kisi.value).trim();
    const metin = f.metin.value.trim();
    if (!kisi || !metin) return;

    if (!kullanici()) IV.yaz(AD_ANAHTAR, kisi);
    const l = getir();
    const g = l.find(x => x.id === id);
    if (!g) return;
    const hedef = yanitHedef[id];
    const yId = "y" + Date.now();
    g.yorumlar.push({ id: yId, ust: hedef ? hedef.id : null, kisi, metin, tarih: Date.now() });
    delete yanitHedef[id];
    kaydet(l);
    acikYorumlar.add(id);

    IV.xpKazan("yorum", yId);
    if (IV.kucuk(g.kisi) !== IV.kucuk(kisi)) {
      IV.bildirimEkle(g.kisi, kisi + " paylaşımına yorum yazdı.");
    }
    if (hedef && IV.kucuk(hedef.kisi) !== IV.kucuk(kisi)) {
      IV.bildirimEkle(hedef.kisi, kisi + " yorumuna yanıt verdi.");
    }
    ciz();
  });

  sekmeler.addEventListener("click", e => {
    const btn = e.target.closest(".sekme");
    if (btn) sekmeyiSec(btn.dataset.sekme);
  });
  arama.addEventListener("input", () => { gorunen = SAYFA; cizAkis(); });
  etiketBulutu.addEventListener("click", etiketeGit);
  bildirimKutu.addEventListener("click", e => {
    if (e.target.id === "okunduBtn" && kullanici()) { IV.bildirimOkundu(kullanici()); cizBildirim(); }
  });

  window.addEventListener("storage", e => {
    if (!e.key || [ANAHTAR, HIKAYE_ANAHTAR, YERIMI_ANAHTAR, IV.ANAHTAR].includes(e.key)) ciz();
  });
  document.addEventListener("bildirimDegisti", cizBildirim);
  document.addEventListener("xpDegisti", cizLider);
  document.addEventListener("oturumDegisti", () => {
    form.kisi.value = kayitliAd();
    form.kisi.readOnly = Boolean(kullanici());
    ciz();
  });

  /* Bugünün Topluluk Sorusu */
  const paylasimAlani = document.getElementById("paylasim-alani");
  if (paylasimAlani && typeof IV.gununSorusu === "function") {
    const soru = IV.gununSorusu();
    const gs = document.createElement("div");
    gs.className = "gunun-sorusu-kutu";
    gs.innerHTML =
      '<div class="gs-ust"><span class="gs-etiket">' + IV.ikon("parilti", 13) + ' Bugünün Topluluk Sorusu</span></div>' +
      '<p class="gs-metin">' + IV.temiz(soru) + '</p>' +
      '<button type="button" class="ikincil gs-btn" id="gsCevaplaBtn">' + IV.ikon("kalem", 13) + ' Soruyu Yanıtla</button>';
    paylasimAlani.insertBefore(gs, paylasimAlani.firstChild);
    gs.querySelector("#gsCevaplaBtn").addEventListener("click", () => {
      form.tur.value = "paylasim";
      puanAlani.style.display = "none";
      form.metin.value = "Bugünün sorusuna cevabım (#gununsorusu): ";
      form.metin.focus();
    });
  }

  form.kisi.value = kayitliAd();
  if (kullanici()) form.kisi.readOnly = true;
  oyunListesiDoldur();
  ciz();

  /* =====================================================================
     4) v17: TOPLULUK İÇİ 5 OYUNCU SOHBET ODASI (Eğlenceli Oyuncu Sohbeti)
  ===================================================================== */
  const OYUNCU_ODALAR = [
    { id: "tanisma", ad: "#tanisma-salonu", baslik: "Tanışma Salonu", aciklama: "Yeni gelenler merhaba desin, ne oynadığını ve favori türünü paylaşsın.", ikon: "ev" },
    { id: "korku", ad: "#korku-geceleri", baslik: "Korku Geceleri", aciklama: "Psikolojik gerilim, atmosferik korku ve gece oynanan oyunlar.", ikon: "ates" },
    { id: "cozy", ad: "#cozy-kosesi", baslik: "Cozy Köşesi", aciklama: "Sakin, rahatlatıcı, çay-kahve eşliğinde oynanan oyunlar.", ikon: "kalp" },
    { id: "hikaye", ad: "#hikaye-ve-rpg", baslik: "Hikâye & RPG", aciklama: "Derin hikâyeler, kült RPG'ler ve unutulmaz karakterler.", ikon: "parilti" },
    { id: "piksel", ad: "#piksel-ve-retro", baslik: "Piksel & Retro", aciklama: "Platform, metroidvania, bulmaca ve piksel sanat tutkusu.", ikon: "oyun" }
  ];
  const SOHBET_KEY = "indieverse_sohbet";
  const modBar = document.getElementById("toplulukModBar");
  const modAkis = document.getElementById("toplulukModAkis");
  const modSohbet = document.getElementById("toplulukModSohbet");
  const oPanel = document.getElementById("oyuncuOdaPanel");
  const oKutu = document.getElementById("oyuncuSohbetKutu");
  const oForm = document.getElementById("oyuncuSohbetFormu");
  let oAktif = "tanisma";
  let oGorsel = "";

  if (modBar && oPanel && oKutu && oForm) {
    document.getElementById("oyuncuGorselIkon").innerHTML = IV.ikon("resim", 15);
    oPanel.innerHTML = '<div class="oda-butonlar">' +
      OYUNCU_ODALAR.map(o => '<button type="button" class="oda-btn" data-oda="' + o.id + '">' + IV.ikon(o.ikon, 13) + ' ' + IV.temiz(o.ad) + ' <span class="oda-sayac"></span></button>').join("") +
      '</div>';

    function oSohbetGetir() {
      const ham = IV.oku(SOHBET_KEY, null);
      const v = (ham && typeof ham === "object" && !Array.isArray(ham)) ? Object.assign({}, ham) : {};
      OYUNCU_ODALAR.forEach(o => { if (!Array.isArray(v[o.id])) v[o.id] = []; });
      return v;
    }

    function oSohbetCiz() {
      const tum = oSohbetGetir();
      const oda = OYUNCU_ODALAR.find(o => o.id === oAktif) || OYUNCU_ODALAR[0];
      document.getElementById("oyuncuOdaBaslik").textContent = oda.ad + " · " + oda.baslik;
      document.getElementById("oyuncuOdaAciklama").textContent = oda.aciklama;
      oPanel.querySelectorAll(".oda-btn").forEach(b => {
        const arr = tum[b.dataset.oda] || [];
        b.classList.toggle("aktif", b.dataset.oda === oAktif);
        b.querySelector(".oda-sayac").textContent = arr.length ? String(arr.length) : "";
      });
      const liste = tum[oAktif] || [];
      const me = kullanici();
      const k = kimlik();
      if (!liste.length) {
        oKutu.innerHTML = '<div class="bos-durum">' + IV.ikon(oda.ikon, 28) + '<p><b>' + IV.temiz(oda.ad) + '</b> odasında henüz mesaj yok.</p><small>İlk mesajı veya ekran görüntüsünü atarak sohbeti başlat!</small></div>';
        return;
      }
      oKutu.innerHTML = liste.map(m => {
        const benim = (me && IV.kucuk(m.kisi) === IV.kucuk(me)) || m.sahip === k;
        const sv = IV.yazarRozet ? IV.yazarRozet(m.kisi) : null;
        const rozet = sv ? '<img class="yazar-rozet" src="' + IV.rozetUrl(sv, true) + '" alt="' + IV.temiz(sv.ad) + '">' : "";
        const metin = m.metin ? (IV.spoilerHtml ? IV.spoilerHtml(IV.temiz(m.metin)) : IV.temiz(m.metin)) : "";
        const gorselHtml = m.gorsel ? '<div class="sohbet-gorsel-kap"><img class="sohbet-gorsel" src="' + m.gorsel + '" alt="Sohbet görseli" data-buyut="1"></div>' : "";
        const tepkiler = m.tepkiler || {};
        const tepkiBtn = EMOJILER.map(ad => {
          const arr = tepkiler[ad] || [];
          return '<button type="button" class="sohbet-tepki' + (arr.includes(k) ? ' aktif' : '') + '" data-otepki="' + ad + '" title="' + (TEPKI_AD[ad] || ad) + '">' +
            '<img class="sticker-mini" src="img/sticker-' + ad + '.png" alt="' + (TEPKI_AD[ad] || ad) + '">' +
            (arr.length ? '<span>' + arr.length + '</span>' : '') + '</button>';
        }).join("");
        const saatTxt = new Date(m.tarih).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
        return '<div class="mesaj' + (benim ? ' benim' : '') + '" data-id="' + m.id + '">' +
          '<div class="mesaj-ust">' +
            '<span class="mesaj-avatar" style="background:' + renk(m.kisi) + '">' + IV.temiz(m.kisi.charAt(0).toUpperCase()) + '</span>' +
            '<button type="button" class="kisi-link" data-profil="' + IV.temiz(m.kisi) + '"><b>' + IV.temiz(m.kisi) + '</b></button>' + rozet +
            '<span class="mesaj-saat">' + saatTxt + '</span>' +
            (benim ? '<div class="mesaj-islem"><button type="button" class="mesaj-btn sil" data-osil="1" title="Sil">' + IV.ikon("sil", 13) + '</button></div>' : '') +
          '</div>' +
          (metin ? '<div class="mesaj-metin">' + metin + '</div>' : '') +
          gorselHtml +
          '<div class="mesaj-tepkiler">' + tepkiBtn + '</div>' +
        '</div>';
      }).join("");
      oKutu.scrollTop = oKutu.scrollHeight;
    }

    modBar.addEventListener("click", e => {
      const b = e.target.closest(".sekme[data-tmod]");
      if (!b) return;
      const m = b.dataset.tmod;
      modBar.querySelectorAll(".sekme").forEach(x => x.classList.toggle("aktif", x.dataset.tmod === m));
      modAkis.hidden = (m !== "akis");
      modSohbet.hidden = (m !== "sohbet");
      if (m === "sohbet") {
        oForm.kisi.value = kayitliAd();
        oForm.kisi.readOnly = Boolean(kullanici());
        oSohbetCiz();
      }
    });

    oPanel.addEventListener("click", e => {
      const b = e.target.closest(".oda-btn[data-oda]");
      if (b) { oAktif = b.dataset.oda; oSohbetCiz(); }
    });

    document.getElementById("oyuncuLfgBtn").addEventListener("click", () => {
      oForm.metin.value = "Bu akşam birlikte oyun oynamak isteyen var mı? (Oyun arkadaşı arıyorum)";
      oForm.metin.focus();
    });

    document.getElementById("oyuncuGorselInput").addEventListener("change", async e => {
      const d = e.target.files && e.target.files[0];
      if (!d) return;
      try {
        oGorsel = await IV.gorselSikistir(d, 520, 0.76);
        const on = document.getElementById("oyuncuEkOnizleme");
        on.hidden = false;
        on.innerHTML = '<span class="ek-chip"><img src="' + oGorsel + '" alt="Önizleme"> Görsel hazır <button type="button" id="oGorSil">' + IV.ikon("kapat", 12) + '</button></span>';
        document.getElementById("oGorSil").onclick = () => { oGorsel = ""; on.hidden = true; on.innerHTML = ""; };
      } catch (err) { uyari("Görsel yüklenemedi", "Geçerli bir resim dosyası seç."); }
      e.target.value = "";
    });

    oKutu.addEventListener("click", async e => {
      const img = e.target.closest("img[data-buyut]");
      if (img) { gorselBuyut(img.src); return; }
      const sp = e.target.closest(".spoiler");
      if (sp) { sp.classList.toggle("acik"); return; }
      const pr = e.target.closest(".kisi-link[data-profil]");
      if (pr && typeof IV.miniProfilAc === "function") { IV.miniProfilAc(pr.dataset.profil); return; }
      const kart = e.target.closest(".mesaj");
      if (!kart) return;
      const tum = oSohbetGetir();
      const arr = tum[oAktif] || [];
      const m = arr.find(x => x.id === kart.dataset.id);
      if (!m) return;
      if (e.target.closest("[data-osil]")) {
        tum[oAktif] = arr.filter(x => x.id !== m.id);
        IV.yaz(SOHBET_KEY, tum); oSohbetCiz(); return;
      }
      const tb = e.target.closest("[data-otepki]");
      if (tb) {
        const tur = tb.dataset.otepki;
        const k = kimlik();
        if (!m.tepkiler) m.tepkiler = {};
        if (!Array.isArray(m.tepkiler[tur])) m.tepkiler[tur] = [];
        const i = m.tepkiler[tur].indexOf(k);
        if (i === -1) m.tepkiler[tur].push(k);
        else m.tepkiler[tur].splice(i, 1);
        IV.yaz(SOHBET_KEY, tum);
        if (IV.ses) IV.ses("tik");
        oSohbetCiz();
      }
    });

    oForm.addEventListener("submit", e => {
      e.preventDefault();
      const kisi = (kullanici() || oForm.kisi.value).trim();
      const metin = oForm.metin.value.trim();
      if (!kisi || (!metin && !oGorsel)) return;
      if (!IV.hizSiniri("sohbet", 2000)) { uyari("Biraz yavaş", "Yeni mesaj için 2 saniye bekle."); return; }
      const tum = oSohbetGetir();
      tum[oAktif].push({ id: "om" + Date.now(), kisi, metin, gorsel: oGorsel || "", sahip: kimlik(), tarih: Date.now(), tepkiler: {} });
      if (tum[oAktif].length > 100) tum[oAktif] = tum[oAktif].slice(-100);
      IV.yaz(SOHBET_KEY, tum);
      if (IV.ses) IV.ses("bildirim");
      IV.xpKazan("sohbet", oAktif + "-" + Date.now());
      oGorsel = "";
      document.getElementById("oyuncuEkOnizleme").hidden = true;
      oForm.metin.value = "";
      oSohbetCiz();
    });
  }
})();
