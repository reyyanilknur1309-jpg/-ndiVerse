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
 case "yeni": return a.idx - b.idx;
 default: return b.skor - a.skor || b.g - a.g;
 }
 });
 return liste.map(x => x.o);
 }

 let kilitSira = [];

 function ciz(sirayiKoru) {
 const acik = IV.acikKartlar(sonuclar);
 const liste = filtrele();
 if (sirayiKoru === true && kilitSira.length) {
 liste.sort((a, b) => kilitSira.indexOf(a.id) - kilitSira.indexOf(b.id));
 }
 kilitSira = liste.map(o => o.id);
 sayi.textContent = liste.length ? `${liste.length} oyun bulundu.` : "";
 sonuclar.innerHTML = liste.length
 ? liste.map(o => IV.kartHtml(o)).join("")
 : `<div class="bos-mesaj"> Aradığın kriterlere uygun oyun bulunamadı. Başka anahtar kelimeler dene.</div>`;
 IV.acikKartlariGeriYukle(sonuclar, acik);
 }

 form.addEventListener("submit", e => { e.preventDefault(); ciz(); });
 form.addEventListener("change", () => ciz());
 form.arananKelime.addEventListener("input", () => ciz());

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
 if (qTur && form.anaTur.querySelector('option[value="' + qTur + '"]')) form.anaTur.value = qTur;
 if (qAtm) {
   const r = form.querySelector('input[name="atmosfer"][value="' + qAtm + '"]');
   if (r) r.checked = true;
 }

 ciz();
})();
