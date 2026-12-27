/* ================= IndieVerse Pro Modülü (v4) =================
 1) Saf Web Audio API ses efektleri + üst menüde ses düğmesi
 2) Cam efektli özel onay modalı (IV.onay)
 3) Ctrl+K Hızlı Komut Paleti & Global Arama
 4) Adım adım İnteraktif Site Turu (IV.turBaslat)
 5) JSON Veri Yedekleme & Geri Yükleme (IV.veriIndir / IV.veriYukle)
 6) PWA Service Worker kaydı
================================================================ */
(function () {
 if (typeof IV === "undefined") return;

 /* ---------- 1) Saf Web Audio API Ses Motoru ---------- */
 const SES_ANAHTAR = "indieverse_ses";
 let sesAcik = IV.oku(SES_ANAHTAR, true) !== false;
 let sesCtx = null;

 function ctxAl() {
 if (!sesAcik) return null;
 const AC = window.AudioContext || window.webkitAudioContext;
 if (!AC) return null;
 if (!sesCtx) {
 try { sesCtx = new AC(); } catch (e) { return null; }
 }
 if (sesCtx.state === "suspended") sesCtx.resume().catch(() => {});
 return sesCtx;
 }

 function nota(ctx, frekans, basla, sure, tip = "sine", siddet = 0.08) {
 const osc = ctx.createOscillator();
 const gain = ctx.createGain();
 osc.type = tip;
 osc.frequency.setValueAtTime(frekans, basla);
 gain.gain.setValueAtTime(0.0001, basla);
 gain.gain.exponentialRampToValueAtTime(siddet, basla + 0.015);
 gain.gain.exponentialRampToValueAtTime(0.0001, basla + sure);
 osc.connect(gain);
 gain.connect(ctx.destination);
 osc.start(basla);
 osc.stop(basla + sure + 0.02);
 }

 IV.ses = function (tur) {
 const ctx = ctxAl();
 if (!ctx) return;
 const t = ctx.currentTime;
 switch (tur) {
 case "yildiz":
 nota(ctx, 587.3, t, 0.14, "triangle", 0.07);
 nota(ctx, 880, t + 0.06, 0.18, "sine", 0.06);
 break;
 case "xp":
 nota(ctx, 523.25, t, 0.12, "sine", 0.07);
 nota(ctx, 659.25, t + 0.07, 0.14, "sine", 0.07);
 nota(ctx, 783.99, t + 0.14, 0.22, "triangle", 0.06);
 break;
 case "evrim":
 [392, 493.88, 587.33, 783.99, 987.77].forEach((f, i) =>
 nota(ctx, f, t + i * 0.09, 0.38, "triangle", 0.085)
 );
 break;
 case "peri":
 nota(ctx, 1046.5, t, 0.11, "sine", 0.05);
 nota(ctx, 1318.5, t + 0.05, 0.16, "sine", 0.045);
 break;
 case "basari":
 nota(ctx, 440, t, 0.12, "sine", 0.06);
 nota(ctx, 659.25, t + 0.08, 0.2, "sine", 0.06);
 break;
 case "uyari":
 nota(ctx, 260, t, 0.15, "sawtooth", 0.04);
 break;
 default:
 nota(ctx, 660, t, 0.07, "sine", 0.04);
 }
 };

 IV.sesAcikMi = () => sesAcik;
 IV.sesDegistir = function () {
 sesAcik = !sesAcik;
 IV.yaz(SES_ANAHTAR, sesAcik);
 const btn = document.getElementById("navSesBtn");
 if (btn) {
 btn.innerHTML = IV.ikon(sesAcik ? "sesAcik" : "sesKapali", 16);
 btn.title = sesAcik ? "Ses efektlerini kapat" : "Ses efektlerini aç";
 btn.setAttribute("aria-pressed", String(sesAcik));
 }
 if (sesAcik) IV.ses("peri");
 return sesAcik;
 };

   /* Su Perisi Lira'nın gerçek Türkçe ses replikleri (44.1 kHz MP3 + Audio Unlock) */
  const SES_HAVUZ = {};
  ["hosgeldin", "xp", "evrim", "yardim"].forEach(ad => {
    const a = new Audio("audio/lira-" + ad + ".mp3?v=80");
    a.preload = "auto";
    a.volume = 0.88;
    SES_HAVUZ[ad] = a;
  });

  let aktifSes = null;
  let sonXpSes = 0;

  /* Tarayıcı Autoplay kilidini ilk kullanıcı etkileşiminde aç */
  function sesKilidiniAc() {
    ctxAl();
    Object.values(SES_HAVUZ).forEach(a => {
      try { a.load(); } catch (e) {}
    });
  }
  document.addEventListener("pointerdown", sesKilidiniAc, { once: true, passive: true });
  document.addEventListener("keydown", sesKilidiniAc, { once: true, passive: true });

  IV.liraKonus = function (ad) {
    if (!sesAcik) return;
    if (ad === "xp") {
      if (Date.now() - sonXpSes < 15000) return;
      sonXpSes = Date.now();
    }
    try {
      if (aktifSes) { aktifSes.pause(); aktifSes.currentTime = 0; }
      const ses = SES_HAVUZ[ad] || new Audio("audio/lira-" + ad + ".mp3?v=80");
      ses.currentTime = 0;
      ses.volume = 0.88;
      aktifSes = ses;
      const p = ses.play();
      if (p && typeof p.catch === "function") {
        p.catch(err => console.warn("Lira sesi tarayıcı tarafından bekletildi:", err.message || err));
      }
    } catch (e) {
      console.warn("Lira ses hatası:", e);
    }
  };

  /* Otomatik ses bağlantıları */
 document.addEventListener("xpDegisti", e => {
    if (e.detail && e.detail.miktar > 0) { IV.ses("xp"); IV.liraKonus("xp"); }
  });
 document.addEventListener("evrimGecirdi", () => { IV.ses("evrim"); setTimeout(() => IV.liraKonus("evrim"), 600); });
 document.addEventListener("click", e => {
 if (e.target.closest(".yildiz")) IV.ses("yildiz");
 else if (e.target.closest("[data-fav]")) IV.ses("basari");
 });

 /* ---------- 2) Özel Cam Onay Modalı (IV.onay) ---------- */
 IV.onay = function (mesaj, secenek = {}) {
 const baslik = secenek.baslik || "Onaylıyor musun?";
 const onayYazi = secenek.onayYazi || "Evet, devam et";
 const iptalYazi = secenek.iptalYazi || "Vazgeç";
 const tehlikeli = !!secenek.tehlikeli;

 return new Promise(resolve => {
 const katman = document.createElement("div");
 katman.className = "iv-modal-katman";
 katman.setAttribute("role", "dialog");
 katman.setAttribute("aria-modal", "true");
 katman.setAttribute("aria-label", baslik);
 katman.innerHTML =
 '<div class="iv-modal-kutu">' +
 '<h3>' + IV.temiz(baslik) + '</h3>' +
 '<p>' + IV.temiz(mesaj) + '</p>' +
 '<div class="iv-modal-aksiyon">' +
 '<button type="button" class="ikincil" data-secim="iptal">' + IV.temiz(iptalYazi) + '</button>' +
 '<button type="button" class="' + (tehlikeli ? "tehlike" : "") + '" data-secim="onay">' + IV.temiz(onayYazi) + '</button>' +
 '</div>' +
 '</div>';
 document.body.appendChild(katman);
 requestAnimationFrame(() => katman.classList.add("acik"));

 const onayBtn = katman.querySelector('[data-secim="onay"]');
 if (onayBtn) onayBtn.focus();

 function bitir(sonuc) {
 document.removeEventListener("keydown", tus);
 katman.classList.remove("acik");
 setTimeout(() => katman.remove(), 220);
 resolve(sonuc);
 }
 function tus(e) {
 if (e.key === "Escape") bitir(false);
 }
 document.addEventListener("keydown", tus);
 katman.addEventListener("click", e => {
 if (e.target === katman || e.target.closest('[data-secim="iptal"]')) bitir(false);
 else if (e.target.closest('[data-secim="onay"]')) {
 IV.ses("basari");
 bitir(true);
 }
 });
 });
 };

 /* ---------- 3) JSON Veri Yedekleme & Geri Yükleme ---------- */
 IV.veriIndir = function () {
 const paket = {
 uygulama: "IndieVerse",
 surum: 4,
 tarih: new Date().toISOString(),
 veriler: {}
 };
 try {
 for (let i = 0; i < localStorage.length; i++) {
 const k = localStorage.key(i);
 if (k && k.startsWith("indieverse_")) {
 paket.veriler[k] = IV.oku(k, localStorage.getItem(k));
 }
 }
 } catch (e) {
 IV.bildir("<b>Yedeklenemedi</b><span>Tarayıcı depolamasına erişilemedi.</span>", "uyari");
 return;
 }
 const blob = new Blob([JSON.stringify(paket, null, 2)], { type: "application/json" });
 const url = URL.createObjectURL(blob);
 const a = document.createElement("a");
 a.href = url;
 a.download = "indieverse-yedek-" + IV.gun() + ".json";
 document.body.appendChild(a);
 a.click();
 a.remove();
 setTimeout(() => URL.revokeObjectURL(url), 1000);
 IV.ses("basari");
 IV.bildir("<b> Yedek indirildi</b><span>Tüm verilerin JSON dosyasına kaydedildi.</span>", "xp");
 };

 IV.veriYukle = function (dosya) {
 if (!dosya) return;
 const okuyucu = new FileReader();
 okuyucu.onload = () => {
 try {
 const paket = JSON.parse(String(okuyucu.result || ""));
 if (!paket || paket.uygulama !== "IndieVerse" || !paket.veriler || typeof paket.veriler !== "object") {
 throw new Error("Geçersiz dosya");
 }
 Object.entries(paket.veriler).forEach(([k, v]) => {
 if (k.startsWith("indieverse_")) IV.yaz(k, v);
 });
 IV.ses("evrim");
 IV.bildir("<b> Yedek yüklendi</b><span>Sayfa yenileniyor...</span>", "xp");
 setTimeout(() => location.reload(), 900);
 } catch (e) {
 IV.ses("uyari");
 IV.bildir("<b>Geçersiz yedek dosyası</b><span>Lütfen geçerli bir IndieVerse JSON yedeği seç.</span>", "uyari");
 }
 };
 okuyucu.readAsText(dosya);
 };

 /* ---------- 4) Ctrl+K Hızlı Komut Paleti & Global Arama ---------- */
 const SAYFALAR = [
 { ad: "Ana Sayfa", ikon: "ev", alt: "Vitrin, canlı istatistikler ve evrim yolculuğu", url: "index.html" },
 { ad: "Oyun Keşfet", ikon: "oyun", alt: "Akıllı filtreleme ve Güvenilir Puan sıralaması", url: "oyuncu.html" },
 { ad: "Geliştirici Paneli", ikon: "arac", alt: "Yeni oyun yayınla ve 4-kriter analizini gör", url: "gelistirici.html" },
 { ad: "Geliştirici Ağı", ikon: "ekip", alt: "5 sohbet kanalı ve ekip arkadaşı ilanları", url: "ag.html" },
 { ad: "Topluluk", ikon: "sohbet", alt: "Gönderiler, #etiketler, tepkiler ve bildirimler", url: "topluluk.html" },
 { ad: "Profilim", ikon: "rozet", alt: "Gelişmiş seviye barı, uzmanlık dalları ve başarımlar", url: "profil.html" },
 { ad: "Üye Ol / Giriş", ikon: "anahtar", alt: "Hesap oluştur veya giriş yap", url: "uye.html" }
 ];

 let paletAcik = false;
 let paletKatman = null;
 let seciliIndeks = 0;
 let sonOgeler = [];

 function paletOgeleri(sorgu) {
 const q = IV.kucuk(sorgu).trim();
 const liste = [];

 // Oyunlar
 IV.oyunlariGetir().forEach(o => {
 const metin = IV.kucuk(o.ad + " " + o.studyo + " " + (o.anahtar || []).join(" ") + " " + (IV.turler[o.tur] || ""));
 if (!q || metin.includes(q)) {
 const p = IV.ortalama(o);
 liste.push({
 grup: "Oyunlar",
 ikon: "oyun",
 ad: o.ad,
 alt: o.studyo + " · " + (p.adet ? p.ort.toFixed(1) + " ★" : "Yeni"),
 aksiyon: () => { location.href = "oyun.html?id=" + encodeURIComponent(o.id); }
 });
 }
 });

 // Sayfalar
 SAYFALAR.forEach(s => {
 if (!q || IV.kucuk(s.ad + " " + s.alt).includes(q)) {
 liste.push({
 grup: "Sayfalar",
 ikon: s.ikon,
 ad: s.ad,
 alt: s.alt,
 aksiyon: () => { location.href = s.url; }
 });
 }
 });

 // Hızlı Komutlar
 const komutlar = [
 { ad: "İnteraktif Site Turunu Başlat", ikon: "parilti", alt: "Bu sayfadaki önemli özellikleri adım adım gez", aksiyon: () => IV.turBaslat() },
 { ad: sesAcik ? "Ses Efektlerini Kapat" : "Ses Efektlerini Aç", ikon: sesAcik ? "sesKapali" : "sesAcik", alt: "Web Audio API tınılarını değiştir", aksiyon: () => IV.sesDegistir() },
 { ad: "Verileri JSON Olarak Yedekle", ikon: "indir", alt: "Tüm yerel kayıtları bilgisayarına indir", aksiyon: () => IV.veriIndir() }
 ];
 komutlar.forEach(k => {
 if (!q || IV.kucuk(k.ad + " " + k.alt).includes(q)) {
 liste.push(Object.assign({ grup: "Hızlı Komutlar" }, k));
 }
 });

 return liste.slice(0, 12);
 }

 function paletListeCiz(q) {
 const kutu = paletKatman && paletKatman.querySelector("#paletListe");
 if (!kutu) return;
 sonOgeler = paletOgeleri(q);
 seciliIndeks = 0;
 if (!sonOgeler.length) {
 kutu.innerHTML = '<div class="bos-mesaj" style="padding:18px;">Sonuç bulunamadı.</div>';
 return;
 }
 kutu.innerHTML = sonOgeler.map((x, i) =>
 '<button type="button" class="palet-oge' + (i === 0 ? " secili" : "") + '" data-idx="' + i + '">' +
 '<span class="palet-ikon">' + IV.ikon(x.ikon, 16) + '</span>' +
 '<span class="palet-metin"><b>' + IV.temiz(x.ad) + '</b><small>' + IV.temiz(x.alt) + '</small></span>' +
 '<span class="etiket">' + IV.temiz(x.grup) + '</span>' +
 '</button>'
 ).join("");
 }

 function paletSecGuncelle() {
 if (!paletKatman) return;
 paletKatman.querySelectorAll(".palet-oge").forEach((el, i) => {
 el.classList.toggle("secili", i === seciliIndeks);
 if (i === seciliIndeks) el.scrollIntoView({ block: "nearest" });
 });
 }

 IV.hizliAramaAc = function () {
 if (paletAcik) { paletKapat(); return; }
 paletAcik = true;
 paletKatman = document.createElement("div");
 paletKatman.className = "iv-modal-katman palet-katman";
 paletKatman.setAttribute("role", "dialog");
 paletKatman.setAttribute("aria-modal", "true");
 paletKatman.setAttribute("aria-label", "Hızlı Arama ve Komutlar");
 paletKatman.innerHTML =
 '<div class="palet-kutu">' +
 '<div class="palet-ust">' +
 '<span>' + IV.ikon('arama', 16) + '</span>' +
 '<input type="text" id="paletGirdi" placeholder="Oyun, sayfa veya komut ara... (Esc ile kapat)" autocomplete="off">' +
 '<kbd>ESC</kbd>' +
 '</div>' +
 '<div class="palet-liste" id="paletListe"></div>' +
 '</div>';
 document.body.appendChild(paletKatman);
 requestAnimationFrame(() => paletKatman.classList.add("acik"));

 const girdi = paletKatman.querySelector("#paletGirdi");
 paletListeCiz("");
 girdi.focus();

 girdi.addEventListener("input", () => paletListeCiz(girdi.value));
 girdi.addEventListener("keydown", e => {
 if (e.key === "ArrowDown") {
 e.preventDefault();
 if (sonOgeler.length) { seciliIndeks = (seciliIndeks + 1) % sonOgeler.length; paletSecGuncelle(); }
 } else if (e.key === "ArrowUp") {
 e.preventDefault();
 if (sonOgeler.length) { seciliIndeks = (seciliIndeks - 1 + sonOgeler.length) % sonOgeler.length; paletSecGuncelle(); }
 } else if (e.key === "Enter") {
 e.preventDefault();
 const oge = sonOgeler[seciliIndeks];
 if (oge) { paletKapat(); oge.aksiyon(); }
 }
 });

 paletKatman.addEventListener("click", e => {
 if (e.target === paletKatman) { paletKapat(); return; }
 const b = e.target.closest(".palet-oge");
 if (b) {
 const oge = sonOgeler[Number(b.dataset.idx)];
 paletKapat();
 if (oge) oge.aksiyon();
 }
 });
 };

 function paletKapat() {
 if (!paletAcik || !paletKatman) return;
 paletAcik = false;
 const k = paletKatman;
 paletKatman = null;
 k.classList.remove("acik");
 setTimeout(() => k.remove(), 200);
 }

 document.addEventListener("keydown", e => {
 if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
 e.preventDefault();
 IV.hizliAramaAc();
 } else if (e.key === "Escape" && paletAcik) {
 paletKapat();
 }
 });

 /* ---------- 5) İnteraktif Site Turu (IV.turBaslat) ---------- */
 const TUR_ADIMLARI = {
 "index.html": [
 { secici: ".hero", baslik: "IndieVerse'e Hoş Geldin ", metin: "Buradan canlı platform istatistiklerini görebilir, oyuncu ya da geliştirici olarak hemen başlayabilirsin." },
 { secici: "#ruh-hali", baslik: "Ruh Hâline Göre Keşfet", metin: "Moduna göre tek tıkla korku, cozy, piksel veya RPG dünyalarına dalabilirsin." },
 { secici: "#haftaninOyunu", baslik: "Haftanın Oyunu Vitrini", metin: "Güvenilir Puan algoritmasıyla zirveye çıkan oyun burada otomatik sergilenir. Başlığa tıklayıp detayını inceleyebilirsin." },
 { secici: "#yolculuk", baslik: "7 Aşamalı Evrim Yolculuğu", metin: "Balık'tan Evren Bekçisi'ne uzanan yolda her formun hem XP eşiği hem de özel evrim şartı vardır." },
 { secici: "#periGovde", baslik: "Yardımcı Su Perisi Lira ", metin: "Beni sürükleyip istediğin yere taşıyabilir, tıklandığında evrim durumunu ve günlük görevlerini anında görebilirsin!" }
 ],
 "oyuncu.html": [
 { secici: "#filtreFormu", baslik: "Akıllı Arama & Filtreler ", metin: "'korku prenses' gibi anahtar kelimeler yaz; tür, platform, atmosfer ve Güvenilir Puan sıralamasıyla aradığını hemen bul." },
 { secici: "#sonuclar", baslik: "Detaylı Oyun Kartları ★", metin: "Kartlarda yıldız verebilir, 4 kriteri puanlayıp +3 Kritik XP alabilir veya başlığa tıklayıp radar grafiğini görebilirsin." }
 ],
 "oyun.html": [
 { secici: "#detay", baslik: "Oyun Detay & 4-Kriter Radar Grafiği", metin: "Hikâye, Görsel, Oynanış ve Atmosfer puanları canlı SVG radar grafiğinde birleşir." },
 { secici: "#benzer-alan", baslik: "Benzer Oyunlar", metin: "Aynı türdeki diğer bağımsız yapımları buradan keşfedebilirsin." }
 ],
 "gelistirici.html": [
 { secici: "#oyunEkleFormu", baslik: "Oyununu Vitrinde Yayınla ", metin: "Kapak görseli, demo bağlantısı ve anahtar kelimelerle oyununu ekle; +8 XP ve 'Yapımcı' başarımı kazan." },
 { secici: "#projelerim-alani", baslik: "Projelerim & Analiz", metin: "Yayınladığın oyunların puan dağılımını, 4-kriter radar grafiğini ve oyuncu geri bildirimlerini buradan takip et." }
 ],
 "ag.html": [
 { secici: "#sohbetKutu", baslik: "5 Kanallı Geliştirici Sohbeti ", metin: "Genel, programcı, müzik, çizer ve tasarım kanallarında diğer geliştiricilerle fikir alışverişi yap." },
 { secici: "#agModSekmeler", baslik: "Ekip İlanları (+4 XP) ", metin: "Projen için aradığın rolü yayınla veya açık ilanlara tek tıkla başvur." }
 ],
 "topluluk.html": [
 { secici: "#gonderiFormu", baslik: "Paylaş, Öner ve Etiketle ", metin: "#etiket ve @kullanıcı adı kullanarak paylaşım yap; 50+ karakter incelemelerde ekstra Kritik XP kazan." },
 { secici: "#akis-alani", baslik: "Etkileşimli Topluluk Akışı", metin: "Emoji tepkileri bırak, yorumlara yanıt ver, sevdiğin üreticileri takip et." }
 ],
 "profil.html": [
 { secici: "#profil-alan", baslik: "Gelişmiş RPG Seviye Barı ", metin: "I-II-III alt kademeleri, Seri × Kombo çarpanını, evrim şartını ve 3 uzmanlık dalını buradan takip et." },
 { secici: "#gorev-alan", baslik: "Günlük Görevler & Giriş Serisi ", metin: "Her gün yenilenen 3 görev +5 XP verir; üst üste giriş yaparak 2× seri çarpanına ulaş." }
 ],
 "uye.html": [
 { secici: "#uye-alani", baslik: "Kayıt Ol veya Giriş Yap ", metin: "Şifreler tarayıcıda SHA-256 ile özetlenerek saklanır. Giriş yaptığında tüm XP ve başarımların hesabına işlenir." },
 { secici: "#profilKutusu", baslik: "Canlı Profil Özeti", metin: "Mevcut rozetini, seviyeni ve evrim ilerlemeni anlık olarak buradan izleyebilirsin." }
 ]
 };

 IV.turBaslat = function () {
 const sayfa = (location.pathname.split("/").pop() || "index.html").toLowerCase();
 const ham = TUR_ADIMLARI[sayfa] || TUR_ADIMLARI["index.html"];
 const adimlar = ham.filter(a => document.querySelector(a.secici));
 if (!adimlar.length) return;

 IV.ses("peri");
 let idx = 0;
 let aktifEl = null;

 const katman = document.createElement("div");
 katman.className = "tur-katman";
 katman.innerHTML =
 '<div class="tur-kutu" role="dialog" aria-modal="true" aria-label="İnteraktif Site Turu">' +
 '<div class="tur-ust"><span class="etiket durum" id="turSayac"></span><button type="button" class="peri-kapat" id="turKapat" aria-label="Turu kapat">✕</button></div>' +
 '<h3 id="turBaslik"></h3>' +
 '<p id="turMetin"></p>' +
 '<div class="tur-alt">' +
 '<button type="button" class="ikincil" id="turGeri">← Geri</button>' +
 '<button type="button" id="turIleri">İleri →</button>' +
 '</div>' +
 '</div>';
 document.body.appendChild(katman);

 const sayac = katman.querySelector("#turSayac");
 const baslik = katman.querySelector("#turBaslik");
 const metin = katman.querySelector("#turMetin");
 const geri = katman.querySelector("#turGeri");
 const ileri = katman.querySelector("#turIleri");

 function temizleVurgu() {
 if (aktifEl) { aktifEl.classList.remove("tur-vurgu"); aktifEl = null; }
 }
 function kapat() {
 temizleVurgu();
 document.removeEventListener("keydown", tus);
 katman.remove();
 if (IV.liraYuvayaDon) IV.liraYuvayaDon();
 }
 function goster() {
 temizleVurgu();
 const a = adimlar[idx];
 aktifEl = document.querySelector(a.secici);
 if (aktifEl) {
 aktifEl.classList.add("tur-vurgu");
 aktifEl.scrollIntoView({ behavior: "smooth", block: "center" });
 if (IV.liraHedefeUc) IV.liraHedefeUc(aktifEl, a.baslik);
 }
 sayac.textContent = " Tur · " + (idx + 1) + " / " + adimlar.length;
 baslik.textContent = a.baslik;
 metin.textContent = a.metin;
 geri.hidden = idx === 0;
 ileri.textContent = idx === adimlar.length - 1 ? "Bitir ✓" : "İleri →";
 }
 function tus(e) {
 if (e.key === "Escape") kapat();
 else if (e.key === "ArrowRight") { if (idx < adimlar.length - 1) { idx++; goster(); } else kapat(); }
 else if (e.key === "ArrowLeft" && idx > 0) { idx--; goster(); }
 }

 geri.addEventListener("click", () => { if (idx > 0) { idx--; IV.ses("tik"); goster(); } });
 ileri.addEventListener("click", () => {
 if (idx < adimlar.length - 1) { idx++; IV.ses("tik"); goster(); }
 else { IV.ses("basari"); kapat(); }
 });
 katman.querySelector("#turKapat").addEventListener("click", kapat);
 katman.addEventListener("click", e => { if (e.target === katman) kapat(); });
 document.addEventListener("keydown", tus);
 goster();
 };

 /* ---------- 6) Üst Menüye Hızlı Ara () ve Ses (/) Butonu Ekle ---------- */
 const header = document.querySelector("header");
 if (header && !document.getElementById("navSesBtn")) {
 let sagKap = header.querySelector(".header-aksiyon");
 if (!sagKap) {
 sagKap = document.createElement("div");
 sagKap.className = "header-aksiyon";
 header.appendChild(sagKap);
 }
 const sesBtn = document.createElement("button");
 sesBtn.type = "button";
 sesBtn.className = "nav-ikon-btn";
 sesBtn.id = "navSesBtn";
 sesBtn.title = sesAcik ? "Ses efektlerini kapat" : "Ses efektlerini aç";
 sesBtn.setAttribute("aria-label", "Ses efektleri");
 sesBtn.setAttribute("aria-pressed", String(sesAcik));
 sesBtn.innerHTML = IV.ikon(sesAcik ? "sesAcik" : "sesKapali", 16);
 sesBtn.addEventListener("click", () => IV.sesDegistir());
 sagKap.appendChild(sesBtn);

 const ambBtn = document.createElement("button");
 ambBtn.type = "button";
 ambBtn.className = "nav-ikon-btn";
 ambBtn.id = "navAmbiyansBtn";
 ambBtn.title = "Sualtı Ambiyans Sesi";
 ambBtn.setAttribute("aria-label", "Sualtı Ambiyansı");
 ambBtn.setAttribute("aria-pressed", "false");
 ambBtn.innerHTML = IV.ikon("dalga", 16);
 ambBtn.addEventListener("click", () => IV.ambiyansDegistir());
 sagKap.appendChild(ambBtn);
 }

 
  /* ---------- 8) Sualtı Ambiyans Modu (Saf Web Audio API — Harici Dosya Yok) ---------- */
  let ambAktif = false;
  let ambNode = null;
  let ambLfo = null;

  IV.ambiyansDegistir = function () {
    const btn = document.getElementById("navAmbiyansBtn");
    if (ambAktif) {
      try { if (ambNode) ambNode.stop(); if (ambLfo) ambLfo.stop(); } catch (e) {}
      ambNode = null; ambLfo = null; ambAktif = false;
      if (btn) { btn.classList.remove("aktif-arac"); btn.setAttribute("aria-pressed", "false"); }
      return false;
    }
    const ctx = ctxAl();
    if (!ctx) {
      IV.bildir("<b>Ses kapalı</b><span>Ambiyans için önce üst menüden sesi aç.</span>", "uyari");
      return false;
    }
    // Yumuşak filtrelenmiş okyanus dalgası sentezi
    const bufBoy = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, bufBoy, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let son = 0;
    for (let i = 0; i < bufBoy; i++) {
      const beyaz = Math.random() * 2 - 1;
      son = (son + 0.02 * beyaz) / 1.02;
      data[i] = son * 2.8;
    }
    const kaynak = ctx.createBufferSource();
    kaynak.buffer = buf;
    kaynak.loop = true;

    const filtre = ctx.createBiquadFilter();
    filtre.type = "lowpass";
    filtre.frequency.value = 340;

    const kazanc = ctx.createGain();
    kazanc.gain.value = 0.065;

    // Yavaş nefes alan dalga hareketi (LFO)
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(filtre.frequency);

    kaynak.connect(filtre);
    filtre.connect(kazanc);
    kazanc.connect(ctx.destination);
    kaynak.start();
    lfo.start();

    ambNode = kaynak;
    ambLfo = lfo;
    ambAktif = true;
    if (btn) { btn.classList.add("aktif-arac"); btn.setAttribute("aria-pressed", "true"); }
    IV.bildir("<b>Sualtı Ambiyansı Açıldı</b><span>Derin okyanus dalgaları eşliğinde keşfet.</span>", "xp");
    return true;
  };

  /* ---------- 9) Günün Saatine Göre Yaşayan Atmosfer ---------- */
  function atmosferUygula() {
    const tercih = IV.oku("indieverse_tema", "oto");
    let mod = tercih;
    if (tercih === "oto") {
      const saat = new Date().getHours();
      mod = (saat >= 7 && saat < 18) ? "okyanus" : "gece";
    }
    document.body.classList.toggle("tema-okyanus", mod === "okyanus");
    document.body.classList.toggle("tema-gece", mod === "gece");
  }
  IV.temaDegistir = function (yeni) {
    IV.yaz("indieverse_tema", yeni || "oto");
    atmosferUygula();
  };
  atmosferUygula();

  /* ---------- 10) Tıklanabilir Mini Profil Kartı (Popover + % Ortak Zevk) ---------- */
  IV.miniProfilAc = function (kisiAdi) {
    const ad = String(kisiAdi || "").trim();
    if (!ad) return;
    const h = IV.hesapBul(ad);
    const sv = IV.yazarRozet(ad);
    const unvan = IV.unvanGetir ? IV.unvanGetir(ad) : "";
    const durum = IV.durumGetir ? IV.durumGetir(ad) : "";
    const me = IV.oturum();
    const uyum = me && IV.uyumHesapla ? IV.uyumHesapla(me, ad) : null;
    const takipte = me && IV.takipEdilenler(me).includes(IV.kucuk(ad));
    const benim = me && IV.kucuk(me) === IV.kucuk(ad);

    const katman = document.createElement("div");
    katman.className = "iv-modal-katman";
    katman.setAttribute("role", "dialog");
    katman.setAttribute("aria-modal", "true");
    katman.innerHTML =
      '<div class="iv-modal-kutu mini-profil-kutu">' +
        '<div class="mini-profil-ust">' +
          (sv ? '<img class="mini-profil-rozet" src="' + IV.rozetUrl(sv, true) + '" alt="' + IV.temiz(sv.ad) + '">' : '') +
          '<div><h3>' + IV.temiz(ad) + '</h3>' +
          '<small class="puan-bilgi">' + (h ? (h.rol === "gelistirici" ? "Geliştirici" : "Oyuncu") : "Ziyaretçi") +
          (sv ? " · " + IV.temiz(sv.ad) : "") + (unvan ? " · " + IV.temiz(unvan) : "") + '</small></div>' +
        '</div>' +
        (durum ? '<p class="mini-durum">Şu an: <b>' + IV.temiz(durum) + '</b></p>' : '') +
        (uyum ? '<p class="mini-uyum">' + IV.ikon("parilti", 14) + ' Seninle <b>%' + uyum + ' Ortak Zevk</b> uyumu</p>' : '') +
        (h && h.ilgi && h.ilgi.length ? '<div class="etiketler" style="margin-bottom:14px;">' + h.ilgi.map(t => '<span class="etiket">' + IV.temiz(IV.turler[t] || t) + '</span>').join("") + '</div>' : '') +
        '<div class="iv-modal-aksiyon">' +
          (!benim && me ? '<button type="button" id="mpTakipBtn">' + (takipte ? "Takipten Çık" : "Takip Et") + '</button>' : '') +
          '<button type="button" class="ikincil" data-kapat="1">Kapat</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(katman);
    requestAnimationFrame(() => katman.classList.add("acik"));

    const tk = katman.querySelector("#mpTakipBtn");
    if (tk) {
      tk.addEventListener("click", () => {
        const yeni = IV.takipDegistir(me, ad);
        tk.textContent = yeni ? "Takipten Çık" : "Takip Et";
        if (IV.ses) IV.ses("basari");
      });
    }
    katman.addEventListener("click", e => {
      if (e.target === katman || e.target.closest("[data-kapat]")) {
        katman.classList.remove("acik");
        setTimeout(() => katman.remove(), 200);
      }
    });
  };

  /* ---------- 7) PWA Service Worker Kaydı ---------- */
 if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
 window.addEventListener("load", () => {
 navigator.serviceWorker.register("./sw.js").catch(() => {});
 });
 }
})();
