/* ================= Oyun Keşfet sayfası (v3) ================= */
(function () {
 const form = document.getElementById("filtreFormu");
 const sonuclar = document.getElementById("sonuclar");
 const sayi = document.getElementById("sonucSayisi");

 function puanla(oyun, kelimeler) {
 let skor = 0;
 const ad = IV.kucuk(oyun.ad);
 const studyo = IV.kucuk(oyun.studyo);
 const anahtar = (oyun.anahtar || []).map(IV.kucuk);
 const metin = IV.kucuk(oyun.amac + " " + oyun.aciklama);
 kelimeler.forEach(k => {
 if (ad.includes(k)) skor += 5;
 if (anahtar.some(a => a.includes(k))) skor += 3;
 if (studyo.includes(k)) skor += 2;
 if (metin.includes(k)) skor += 1;
 });
 return skor;
 }

 function filtrele() {
 const arama = IV.kucuk(form.arananKelime.value).trim();
 const kelimeler = arama.split(/[\s,]+/).filter(Boolean);
 const tur = form.anaTur.value;
 const kat = form.katFiltre ? form.katFiltre.value : "tumu";
 const sure = form.sureFiltre ? form.sureFiltre.value : "tumu";
 const platformlar = [...form.querySelectorAll('input[name="platform"]:checked')].map(c => c.value);
 const atmosfer = form.querySelector('input[name="atmosfer"]:checked').value;
 const siralama = form.siralama.value;
 const minPuan = Number(form.minPuan.value);

 const tum = IV.oyunlariGetir();
 const C = IV.genelOrtalama(tum);

 let liste = tum.map((o, idx) => ({
 o, idx,
 skor: kelimeler.length ? puanla(o, kelimeler) : 0,
 p: IV.ortalama(o),
 g: IV.agirlikliPuan(o, C)
 }));

 liste = liste.filter(({ o, skor, p }) => {
 if (kelimeler.length && skor === 0) return false;
 if (tur !== "tumu" && o.tur !== tur) return false;
 if (kat === "indie" && o.kat && o.kat !== "indie") return false;
 if (kat === "kult" && (!o.kat || o.kat === "indie")) return false;
 if (kat === "yerli" && !o.yerli) return false;
 const s = Number(o.sure || 0);
 if (sure === "kisa" && (!s || s > 5)) return false;
 if (sure === "orta" && (!s || s <= 5 || s > 20)) return false;
 if (sure === "uzun" && s <= 20) return false;
 if (platformlar.length && !platformlar.some(x => (o.platformlar || []).includes(x))) return false;
 if (atmosfer !== "hepsi" && o.atmosfer !== atmosfer && o.atmosfer !== "hepsi") return false;
 if (minPuan && p.ort < minPuan) return false;
 return true;
 });

 liste.sort((a, b) => {
 switch (siralama) {
 case "guvenilir": return b.g - a.g;
 case "ortalama": return b.p.ort - a.p.ort || b.p.adet - a.p.adet;
 case "oyadet": return b.p.adet - a.p.adet || b.g - a.g;
 case "kisa": return (a.o.sure || 999) - (b.o.sure || 999);
 case "yeni": return a.idx - b.idx;
 default: return b.skor - a.skor || b.g - a.g;
 }
 });
 return liste.map(x => x.o);
 }

 const SAYFA_BOYUTU = 12;
 let gorunenAdet = SAYFA_BOYUTU;
 let kilitSira = [];

 function ciz(sirayiKoru) {
 const acik = IV.acikKartlar(sonuclar);
 const liste = filtrele();
 if (sirayiKoru === true && kilitSira.length) {
 liste.sort((a, b) => kilitSira.indexOf(a.id) - kilitSira.indexOf(b.id));
 }
 kilitSira = liste.map(o => o.id);
 if (sirayiKoru !== true) gorunenAdet = SAYFA_BOYUTU;
 const gosterilen = liste.slice(0, gorunenAdet);
 sayi.textContent = liste.length
   ? `${liste.length} oyun bulundu` + (liste.length > gosterilen.length ? ` (ilk ${gosterilen.length} gösteriliyor).` : ".")
   : "";
 sonuclar.innerHTML = liste.length
 ? gosterilen.map(o => IV.kartHtml(o)).join("") +
   (liste.length > gosterilen.length
     ? `<div style="grid-column:1/-1;text-align:center;margin-top:8px;"><button type="button" class="ikincil" id="dahaFazlaOyunBtn">Daha Fazla Oyun Göster (${liste.length - gosterilen.length} kaldı)</button></div>`
     : "")
 : `<div class="bos-mesaj"> Aradığın kriterlere uygun oyun bulunamadı. Başka anahtar kelimeler dene.</div>`;
 IV.acikKartlariGeriYukle(sonuclar, acik);
 }

 form.addEventListener("submit", e => { e.preventDefault(); ciz(); });
 form.addEventListener("change", () => ciz());
 form.arananKelime.addEventListener("input", () => ciz());

 sonuclar.addEventListener("click", e => { if (e.target.closest("#dahaFazlaOyunBtn")) { gorunenAdet += SAYFA_BOYUTU; ciz(true); } });
 IV.baglaKartOlaylari(sonuclar, () => { ciz(true); kiyasDoldur(); });
 document.addEventListener("oturumDegisti", () => ciz(true));

 /* ---------- İkili Oyun Karşılaştırma (Çift SVG Radar) ---------- */
 const kiyas1 = document.getElementById("kiyas1");
 const kiyas2 = document.getElementById("kiyas2");
 const kiyasSonuc = document.getElementById("kiyasSonuc");

 function kiyasDoldur() {
   if (!kiyas1 || !kiyas2 || !kiyasSonuc) return;
   const oyunlar = IV.oyunlariGetir();
   const s1 = kiyas1.value, s2 = kiyas2.value;
   const opts = '<option value="">Oyun seç...</option>' +
     oyunlar.map(o => '<option value="' + IV.temiz(o.id) + '">' + IV.temiz(o.ad) + ' (' + IV.temiz(o.studyo) + ')</option>').join("");
   kiyas1.innerHTML = opts;
   kiyas2.innerHTML = opts;
   if (oyunlar.some(o => o.id === s1)) kiyas1.value = s1;
   else if (oyunlar.length >= 2) kiyas1.value = oyunlar[0].id;
   if (oyunlar.some(o => o.id === s2)) kiyas2.value = s2;
   else if (oyunlar.length >= 2) kiyas2.value = oyunlar[1].id;
   kiyasCiz();
 }

 function kiyasCiz() {
   if (!kiyas1 || !kiyas2 || !kiyasSonuc) return;
   const oyunlar = IV.oyunlariGetir();
   if (oyunlar.length < 2) {
     kiyasSonuc.innerHTML = '<div class="bos-mesaj">Karşılaştırma için vitrinde en az 2 oyun olmalı. Geliştirici Paneli\'nden oyun ekleyebilirsin.</div>';
     return;
   }
   const o1 = oyunlar.find(o => o.id === kiyas1.value);
   const o2 = oyunlar.find(o => o.id === kiyas2.value);
   if (!o1 || !o2 || o1.id === o2.id) {
     kiyasSonuc.innerHTML = '<div class="bos-mesaj">Kıyaslamak için yukarıdan iki farklı oyun seç.</div>';
     return;
   }
   const C = IV.genelOrtalama(oyunlar);
   const p1 = IV.ortalama(o1), p2 = IV.ortalama(o2);
   const g1 = IV.agirlikliPuan(o1, C), g2 = IV.agirlikliPuan(o2, C);
   kiyasSonuc.innerHTML =
     '<div class="iki-sutun" style="margin-top:12px;">' +
       IV.ciftRadarSvg(o1, o2) +
       '<div class="tablo-kutu"><table><thead><tr><th>Özellik</th><th>' + IV.temiz(o1.ad) + '</th><th>' + IV.temiz(o2.ad) + '</th></tr></thead><tbody>' +
         '<tr><td><b>Tür</b></td><td>' + IV.temiz(IV.turler[o1.tur] || o1.tur) + '</td><td>' + IV.temiz(IV.turler[o2.tur] || o2.tur) + '</td></tr>' +
         '<tr><td><b>Atmosfer</b></td><td>' + IV.temiz(IV.atmosferler[o1.atmosfer] || o1.atmosfer) + '</td><td>' + IV.temiz(IV.atmosferler[o2.atmosfer] || o2.atmosfer) + '</td></tr>' +
         '<tr><td><b>Ortalama</b></td><td>' + (p1.adet ? p1.ort.toFixed(1) + ' ★ (' + p1.adet + ' oy)' : 'Henüz yok') + '</td><td>' + (p2.adet ? p2.ort.toFixed(1) + ' ★ (' + p2.adet + ' oy)' : 'Henüz yok') + '</td></tr>' +
         '<tr><td><b>Güvenilir Puan</b></td><td><b>' + g1.toFixed(2) + '</b></td><td><b>' + g2.toFixed(2) + '</b></td></tr>' +
       '</tbody></table></div>' +
     '</div>';
 }

 if (kiyas1 && kiyas2) {
   kiyas1.addEventListener("change", kiyasCiz);
   kiyas2.addEventListener("change", kiyasCiz);
   kiyasDoldur();
 }

 /* URL parametrelerinden Ruh Hâline Göre Keşfet filtresi uygula */
 const qs = new URLSearchParams(location.search);
 const qTur = qs.get("tur");
 const qAtm = qs.get("atmosfer");
 const qKat = qs.get("kat");
 if (qKat && form.katFiltre && form.katFiltre.querySelector('option[value="' + qKat + '"]')) form.katFiltre.value = qKat;
 if (qTur && form.anaTur.querySelector('option[value="' + qTur + '"]')) form.anaTur.value = qTur;
 if (qAtm) {
   const r = form.querySelector('input[name="atmosfer"][value="' + qAtm + '"]');
   if (r) r.checked = true;
 }

 ciz();

  /* ---------- v18: Sürpriz Oyun Öner & Hızlı Keşif Kuyruğu (Steam Discovery Queue) ---------- */
  const surprizBtn = document.getElementById("surprizOyunBtn");
  if (surprizBtn) {
    surprizBtn.addEventListener("click", () => {
      const liste = filtrele();
      if (!liste.length) return;
      const secilen = liste[Math.floor(Math.random() * liste.length)];
      if (IV.ses) IV.ses("peri");
      location.href = "oyun.html?id=" + encodeURIComponent(secilen.id);
    });
  }

  const kuyrukKutu = document.getElementById("kesifKuyruk");
  const kuyrukModlar = document.getElementById("kuyrukModlar");
  const YOKSAY_KEY = "indieverse_yoksay";
  let kMod = "tumu";
  let kIndex = 0;

  function yoksayGetir() { return IV.oku(YOKSAY_KEY, []); }
  function yoksayEkle(id) {
    const l = yoksayGetir();
    if (!l.includes(id)) { l.push(id); IV.yaz(YOKSAY_KEY, l); }
  }

  function kuyrukHavuz() {
    const yoksay = new Set(yoksayGetir());
    return IV.oyunlariGetir().filter(o => {
      if (!o || yoksay.has(o.id)) return false;
      if (kMod === "indie") return !o.kat || o.kat === "indie";
      if (kMod === "kult") return o.kat && o.kat !== "indie";
      if (kMod === "yerli") return Boolean(o.yerli);
      return true;
    });
  }

  function kuyrukCiz() {
    if (!kuyrukKutu) return;
    const havuz = kuyrukHavuz();
    if (!havuz.length) {
      kuyrukKutu.innerHTML =
        '<div class="bos-mesaj">Kuyruktaki tüm oyunları inceledin! ' +
        '<button type="button" class="ikincil" id="kuyrukSifirlaBtn">Yoksayılanları Sıfırla</button></div>';
      const sb = kuyrukKutu.querySelector("#kuyrukSifirlaBtn");
      if (sb) sb.onclick = () => { IV.yaz(YOKSAY_KEY, []); kIndex = 0; kuyrukCiz(); };
      return;
    }
    if (kIndex >= havuz.length) kIndex = 0;
    const o = havuz[kIndex];
    const raf = IV.rafGetir ? IV.rafGetir()[o.id] : "";
    const istekte = raf === "istek";
    kuyrukKutu.innerHTML =
      '<div class="kuyruk-kart">' +
        '<div class="kuyruk-sol">' + IV.kapakHtml(o) + '</div>' +
        '<div class="kuyruk-sag">' +
          '<div class="etiketler">' +
            '<span class="etiket">' + IV.temiz(IV.turler[o.tur] || o.tur) + '</span>' +
            '<span class="etiket kat-rozet ' + ((o.kat && o.kat !== "indie") ? 'kult' : 'indie') + '">' + ((o.kat && o.kat !== "indie") ? 'Popüler &amp; Kült' : 'Bağımsız') + '</span>' +
            (o.yerli ? '<span class="etiket yerli-rozet">' + IV.ikon("bayrak", 12) + ' Yerli Yapım</span>' : '') +
            (o.sure ? '<span class="etiket sure-rozet">' + IV.ikon("saat", 12) + ' ~' + Number(o.sure) + ' sa</span>' : '') +
            '<span class="etiket durum">' + (kIndex + 1) + ' / ' + havuz.length + '</span>' +
          '</div>' +
          '<h3><a class="oyun-baslik-link" href="oyun.html?id=' + encodeURIComponent(o.id) + '">' + IV.temiz(o.ad) + '</a></h3>' +
          '<p class="studyo">' + IV.temiz(o.studyo || "") + '</p>' +
          '<p class="amac"><b>Amaç:</b> ' + IV.temiz(o.amac || "") + '</p>' +
          '<p>' + IV.temiz(o.aciklama || "") + '</p>' +
          '<div class="kuyruk-butonlar">' +
            '<button type="button" id="kIstekBtn" class="' + (istekte ? 'aktif' : '') + '">' + IV.ikon("kalp", 14) + ' ' + (istekte ? 'İstek Listesinde' : 'İstek Listesine Ekle') + '</button>' +
            '<button type="button" id="kYoksayBtn" class="ikincil">' + IV.ikon("kapat", 14) + ' İlgilenmiyorum</button>' +
            '<button type="button" id="kSonrakiBtn" class="ikincil">Sonraki →</button>' +
            '<a class="buton ikincil" href="oyun.html?id=' + encodeURIComponent(o.id) + '">Detaya Git</a>' +
          '</div>' +
        '</div>' +
      '</div>';

    kuyrukKutu.querySelector("#kIstekBtn").onclick = () => {
      if (IV.rafAyarla) IV.rafAyarla(o.id, istekte ? "" : "istek");
      if (IV.ses) IV.ses("basari");
      IV.bildir("<b>" + IV.temiz(o.ad) + "</b><span>" + (istekte ? "İstek listesinden çıkarıldı." : "İstek listene eklendi!") + "</span>", "bilgi");
      kIndex = (kIndex + 1) % Math.max(1, kuyrukHavuz().length);
      kuyrukCiz();
    };
    kuyrukKutu.querySelector("#kYoksayBtn").onclick = () => {
      yoksayEkle(o.id);
      if (IV.ses) IV.ses("tik");
      kuyrukCiz();
    };
    kuyrukKutu.querySelector("#kSonrakiBtn").onclick = () => {
      kIndex++;
      if (IV.ses) IV.ses("tik");
      kuyrukCiz();
    };
  }

  if (kuyrukModlar) {
    kuyrukModlar.addEventListener("click", e => {
      const b = e.target.closest(".sekme[data-kmod]");
      if (!b) return;
      kMod = b.dataset.kmod;
      kIndex = 0;
      kuyrukModlar.querySelectorAll(".sekme").forEach(x => x.classList.toggle("aktif", x.dataset.kmod === kMod));
      kuyrukCiz();
    });
  }
  kuyrukCiz();

  /* ---------- v20: 3 Soruluk Akıllı Oyun Bulucu Sihirbazı ---------- */
  const sihirbazKutu = document.getElementById("oyunSihirbaz");
  const adimRozet = document.getElementById("sihirbazAdimRozet");
  if (sihirbazKutu) {
    const SORULAR = [
      {
        anahtar: "mod",
        soru: "1. Şu an nasıl bir deneyim arıyorsun?",
        secenekler: [
          { v: "aksiyon", baslik: "Adrenalin & Aksiyon", alt: "Hızlı platform, refleks, dövüş veya roguelike" },
          { v: "rahat",   baslik: "Sakin & Huzurlu",     alt: "Cozy, stressiz keşif, çiftlik veya rahat bulmaca" },
          { v: "karanlik",baslik: "Karanlık & Gizem",    alt: "Korku, psikolojik gerilim veya dedektiflik" },
          { v: "derin",   baslik: "Derin Hikâye & Strateji", alt: "RPG, taktik, şehir kurma veya seçim odaklı" }
        ]
      },
      {
        anahtar: "sure",
        soru: "2. Bu oyuna ne kadar vakit ayırmak istiyorsun?",
        secenekler: [
          { v: "kisa",  baslik: "Kısa Mola (1–5 saat)",     alt: "Tek oturuşta veya bir hafta sonunda bitsin" },
          { v: "orta",  baslik: "Orta Soluklu (6–20 saat)", alt: "Dengeli tempolu tam bir macera" },
          { v: "uzun",  baslik: "Uzun Yolculuk (20+ saat)", alt: "Haftalarca içine dalacağım büyük dünya" },
          { v: "hepsi", baslik: "Süre Fark Etmez",          alt: "Yeter ki bana uysun" }
        ]
      },
      {
        anahtar: "tarz",
        soru: "3. Önceliğin hangisi?",
        secenekler: [
          { v: "indie",  baslik: "Özgün Bağımsız (Indie)",  alt: "Yaratıcı fikirli bağımsız cevherler" },
          { v: "yerli",  baslik: "Yerli / Türk Yapımı",     alt: "Türkiye'den çıkmış başarılı yapımlar" },
          { v: "piksel", baslik: "Piksel & Retro Sanat",    alt: "Nostaljik 2D piksel estetiği" },
          { v: "kult",   baslik: "Popüler & Kült Klasik",   alt: "Herkesin övdüğü zamansız efsaneler" }
        ]
      }
    ];

    let sAdim = 0;
    const cevaplar = {};

    function sihirbazPuanla(o) {
      let p = 40;
      const nedenler = [];
      const s = Number(o.sure || 12);
      if (cevaplar.mod === "aksiyon" && (o.tur === "platform" || (o.anahtar || []).some(k => /aksiyon|roguelike|dovus|fps/.test(k)))) { p += 28; nedenler.push("Aksiyon temposu"); }
      if (cevaplar.mod === "rahat" && (o.atmosfer === "rahat" || (o.anahtar || []).some(k => /cozy|rahat|ciftlik/.test(k)))) { p += 28; nedenler.push("Sakin atmosfer"); }
      if (cevaplar.mod === "karanlik" && (o.tur === "korku" || o.atmosfer === "psikolojik" || (o.anahtar || []).some(k => /gizem|dedektif|korku/.test(k)))) { p += 28; nedenler.push("Karanlık/gizem tonu"); }
      if (cevaplar.mod === "derin" && (o.tur === "rpg" || o.tur === "strateji")) { p += 28; nedenler.push("Derin RPG/strateji"); }

      if (cevaplar.sure === "kisa" && s <= 5) { p += 16; nedenler.push("~" + s + " saat kısa süre"); }
      else if (cevaplar.sure === "orta" && s > 5 && s <= 20) { p += 16; nedenler.push("~" + s + " saat ideal süre"); }
      else if (cevaplar.sure === "uzun" && s > 20) { p += 16; nedenler.push("~" + s + " saat uzun içerik"); }
      else if (cevaplar.sure === "hepsi") { p += 12; }

      if (cevaplar.tarz === "yerli" && o.yerli) { p += 26; nedenler.push("Yerli Türk yapımı"); }
      else if (cevaplar.tarz === "indie" && (!o.kat || o.kat === "indie")) { p += 15; nedenler.push("Bağımsız yapım"); }
      else if (cevaplar.tarz === "piksel" && o.atmosfer === "piksel") { p += 16; nedenler.push("Piksel sanat"); }
      else if (cevaplar.tarz === "kult" && o.kat && o.kat !== "indie") { p += 15; nedenler.push("Kült/Popüler"); }

      return { o, uyum: Math.min(99, p), neden: nedenler.slice(0, 3).join(" · ") || "Katalog önerisi" };
    }

    function sihirbazCiz() {
      if (sAdim < SORULAR.length) {
        if (adimRozet) adimRozet.textContent = "Adım " + (sAdim + 1) + " / 3";
        const q = SORULAR[sAdim];
        sihirbazKutu.innerHTML =
          '<p class="sihirbaz-soru"><b>' + q.soru + '</b></p>' +
          '<div class="sihirbaz-secenekler">' +
            q.secenekler.map(sec =>
              '<button type="button" class="sihirbaz-btn" data-val="' + sec.v + '">' +
                '<b>' + sec.baslik + '</b><span>' + sec.alt + '</span>' +
              '</button>'
            ).join("") +
          '</div>' +
          (sAdim > 0 ? '<p style="margin-top:10px;"><button type="button" class="ikincil mini" id="sihirbazGeri">← Önceki Soru</button></p>' : '');

        sihirbazKutu.querySelectorAll(".sihirbaz-btn").forEach(btn => {
          btn.onclick = () => {
            cevaplar[q.anahtar] = btn.dataset.val;
            sAdim++;
            if (IV.ses) IV.ses("tik");
            sihirbazCiz();
          };
        });
        const geri = sihirbazKutu.querySelector("#sihirbazGeri");
        if (geri) geri.onclick = () => { sAdim--; sihirbazCiz(); };
      } else {
        if (adimRozet) adimRozet.textContent = "Senin İçin En İyi 3 Oyun";
        const havuz = IV.oyunlariGetir().map(sihirbazPuanla);
        // Aynı puandakileri hafifçe karıştırarak her denemede taze öneri sun
        havuz.sort((a, b) => (b.uyum - a.uyum) || (Math.random() - 0.5));
        const ilk3 = havuz.slice(0, 3);
        sihirbazKutu.innerHTML =
          '<div class="sihirbaz-sonuc-izgara">' +
            ilk3.map(item => {
              const o = item.o;
              return '<article class="sihirbaz-kart">' +
                '<div class="etiketler">' +
                  '<span class="etiket uyum-rozet">%' + item.uyum + ' Uyum</span>' +
                  '<span class="etiket">' + IV.temiz(IV.turler[o.tur] || o.tur) + '</span>' +
                  (o.yerli ? '<span class="etiket yerli-rozet">Yerli</span>' : '') +
                  (o.sure ? '<span class="etiket sure-rozet">~' + Number(o.sure) + ' sa</span>' : '') +
                '</div>' +
                '<h3><a class="oyun-baslik-link" href="oyun.html?id=' + encodeURIComponent(o.id) + '">' + IV.temiz(o.ad) + '</a></h3>' +
                '<p class="studyo">' + IV.temiz(o.studyo || "") + '</p>' +
                '<p class="puan-bilgi">' + IV.temiz(item.neden) + '</p>' +
                '<p>' + IV.temiz(o.amac || o.aciklama || "") + '</p>' +
                '<div class="kuyruk-butonlar" style="margin-top:auto;">' +
                  '<a class="buton mini" href="oyun.html?id=' + encodeURIComponent(o.id) + '">Detaya Git</a>' +
                  '<button type="button" class="ikincil mini" data-sihir-istek="' + IV.temiz(o.id) + '">İstek Listesi</button>' +
                '</div>' +
              '</article>';
            }).join("") +
          '</div>' +
          '<div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;">' +
            '<button type="button" class="ikincil" id="sihirbazYenile">Farklı 3 Öneri Göster</button>' +
            '<button type="button" class="ikincil" id="sihirbazSifirla">Baştan Başla</button>' +
          '</div>';

        sihirbazKutu.querySelectorAll("[data-sihir-istek]").forEach(b => {
          b.onclick = () => {
            if (IV.rafAyarla) IV.rafAyarla(b.dataset.sihirIstek, "istek");
            b.textContent = "Eklendi ✓";
            b.disabled = true;
            if (IV.ses) IV.ses("basari");
          };
        });
        sihirbazKutu.querySelector("#sihirbazYenile").onclick = () => sihirbazCiz();
        sihirbazKutu.querySelector("#sihirbazSifirla").onclick = () => { sAdim = 0; sihirbazCiz(); };
      }
    }
    sihirbazCiz();
  }
})();
