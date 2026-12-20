/* ================= Geliştirici Paneli (v4 Pro) ================= */
(function () {
 const form = document.getElementById("oyunEkleFormu");
 const mesaj = document.getElementById("basariMesaji");
 const projelerim = document.getElementById("projelerim");
 const kapakInput = document.getElementById("kapakDosya");
 const kapakDurum = document.getElementById("kapakDurum");
 const tamamSlider = document.getElementById("tamamlanmaYuzde");
 const tamamDeger = document.getElementById("tamamlanmaDeger");
 if (tamamSlider && tamamDeger) { tamamSlider.addEventListener("input", () => { tamamDeger.textContent = "%" + tamamSlider.value; }); }
 let secilenKapak = "";

 function studyoDoldur() {
 const kul = IV.oturum();
 if (kul && !form.studyoAdi.value.trim()) form.studyoAdi.value = kul;
 }

 /* Yüklenen görseli tarayıcıda Canvas ile 480px JPEG'e sıkıştır (localStorage dostu) */
 if (kapakInput) {
 kapakInput.addEventListener("change", () => {
 const dosya = kapakInput.files && kapakInput.files[0];
 if (!dosya) { secilenKapak = ""; return; }
 const okuyucu = new FileReader();
 okuyucu.onload = () => {
 const img = new Image();
 img.onload = () => {
 const maxW = 480;
 const oran = Math.min(1, maxW / img.width);
 const c = document.createElement("canvas");
 c.width = Math.round(img.width * oran);
 c.height = Math.round(img.height * oran);
 c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
 secilenKapak = c.toDataURL("image/jpeg", 0.78);
 if (kapakDurum) kapakDurum.textContent = " Kapak hazırlandı (" + c.width + "×" + c.height + " px).";
 };
 img.src = okuyucu.result;
 };
 okuyucu.readAsDataURL(dosya);
 });
 }

 function ciz() {
 const acik = IV.acikKartlar(projelerim);
 const kul = IV.oturum();
 const benimkiler = IV.oyunlariGetir().filter(o =>
 o.benim && (!o.sahip || !kul || IV.kucuk(o.sahip) === IV.kucuk(kul))
 );
 projelerim.innerHTML = benimkiler.length
 ? benimkiler.map(o => { const aday = IV.jamAdaylari().includes(o.id); const yz = typeof o.tamamlanma === "number" ? o.tamamlanma : 50; const ek = '<div class="proje-yonetim-bar">' + '<button type="button" class="ikincil mini" data-jam="' + o.id + '"' + (aday ? " disabled" : "") + '>' + (aday ? "Derin Su Jam Adayı ✓" : "Derin Su Jam\'e Aday Göster (+5 XP)") + '</button>' + '<button type="button" class="ikincil mini" data-surum-ac="' + o.id + '">+ Sürüm Notu &amp; % Güncelle</button></div>' + '<form class="surum-hizli-form" data-surum-form="' + o.id + '" hidden>' + '<div class="form-izgara"><p><label>İlerleme (%):<input type="number" name="yuzde" min="0" max="100" value="' + yz + '"></label></p>' + '<p><label>Sürüm:<input type="text" name="surum" placeholder="v0.2" required maxlength="20"></label></p></div>' + '<p><input type="text" name="not" placeholder="Bu sürümde neler değişti?" required maxlength="240"></p>' + '<button type="submit" class="mini">Sürümü Kaydet (+XP)</button></form>'; return IV.kartHtml(o, { sil: true, yorumFormu: false }).replace("</article>", ek + "</article>"); }).join("")
 : `<div class="bos-mesaj">Henüz proje eklemedin. Yukarıdaki formu doldurarak ilk oyununu yayınla! (+8 XP ve Yapımcı başarımı)</div>`;
 IV.acikKartlariGeriYukle(projelerim, acik);
 }

 form.addEventListener("submit", e => {
 e.preventDefault();

 const platformlar = [...form.querySelectorAll('input[name="platform"]:checked')].map(c => c.value);
 if (!platformlar.length) {
 IV.bildir("<b>Platform seçilmedi</b><span>Lütfen en az bir platform işaretle.</span>", "uyari");
 return;
 }

 const kul = IV.oturum();
 const oyun = {
 id: "u" + Date.now(),
 studyo: form.studyoAdi.value.trim(),
 ad: form.oyunAdi.value.trim(),
 tur: form.oyunTuru.value,
 atmosfer: form.atmosfer.value,
 platformlar,
 asama: form.querySelector('input[name="asama"]:checked').value,
 anahtar: form.anahtarKelimeler.value.split(",").map(k => k.trim()).filter(Boolean),
 amac: form.oyunAmaci.value.trim(),
 aciklama: form.oyunAciklama.value.trim(),
 demo: form.demoLink.value.trim(),
 kapak: secilenKapak,
 beta: form.betaTest.checked,
 yerli: !!(form.yerliProje && form.yerliProje.checked),
 tamamlanma: tamamSlider ? Number(tamamSlider.value) : 50,
 devlog: (form.ilkSurum && form.ilkSurum.value.trim()) ? [{ surum: form.ilkSurum.value.trim(), baslik: "İlk Yayın", metin: (form.ilkSurumNotu && form.ilkSurumNotu.value.trim()) || "Proje IndieVerse vitrininde yayınlandı.", zaman: Date.now() }] : [],
 benim: true,
 sahip: kul || "",
 oylar: {},
 detaylar: {},
 yorumlar: []
 };

 const liste = IV.oyunlariGetir();
 liste.unshift(oyun);
 IV.oyunlariKaydet(liste);

 IV.xpKazan("oyun", oyun.id);
 if (kul) IV.basarimKontrol(kul);

 form.reset();
 if (tamamDeger) tamamDeger.textContent = "%50";
 secilenKapak = "";
 if (kapakDurum) kapakDurum.textContent = "Boş bırakırsan türüne özel tematik kapak otomatik üretilir.";
 studyoDoldur();
 mesaj.hidden = false;
 setTimeout(() => { mesaj.hidden = true; }, 5000);
 ciz();
 });

 projelerim.addEventListener("click", async e => {
 const surumAc = e.target.closest("[data-surum-ac]");
    if (surumAc) { const f = projelerim.querySelector('[data-surum-form="' + surumAc.dataset.surumAc + '"]'); if (f) f.hidden = !f.hidden; return; }
    const jamBtn = e.target.closest("[data-jam]");
    if (jamBtn) { if (IV.jamKatil(jamBtn.dataset.jam)) IV.xpKazan("gorev", "jam_" + jamBtn.dataset.jam); ciz(); return; }
    const btn = e.target.closest("[data-sil]");
 if (!btn) return;
 const onay = IV.onay
 ? await IV.onay("Bu projeyi vitrinden kalıcı olarak silmek istediğine emin misin?", { baslik: "Projeyi Sil", onayYazi: " Sil", tehlikeli: true })
 : confirm("Bu projeyi silmek istediğine emin misin?");
 if (!onay) return;
 const liste = IV.oyunlariGetir().filter(o => o.id !== btn.dataset.sil);
 IV.oyunlariKaydet(liste);
 ciz();
 });

 
 projelerim.addEventListener("submit", e => {
   const sf = e.target.closest("[data-surum-form]");
   if (!sf) return;
   e.preventDefault();
   const oid = sf.dataset.surumForm;
   const liste = IV.oyunlariGetir();
   const hedef = liste.find(x => x.id === oid);
   if (!hedef) return;
   hedef.tamamlanma = Math.min(100, Math.max(0, Number(sf.yuzde.value) || 0));
   hedef.devlog = Array.isArray(hedef.devlog) ? hedef.devlog : [];
   hedef.devlog.unshift({
     surum: sf.surum.value.trim(),
     baslik: "Güncelleme (%" + hedef.tamamlanma + ")",
     metin: sf.not.value.trim(),
     zaman: Date.now()
   });
   IV.oyunlariKaydet(liste);
   if (IV.xpKazan) IV.xpKazan("paylasim", "surum_" + oid + "_" + Date.now());
   if (IV.bildir) IV.bildir("<b>Sürüm Notu Yayınlandı</b><span>" + IV.temiz(hedef.ad) + " %" + hedef.tamamlanma + " olarak güncellendi.</span>", "xp");
   ciz();
 });

 IV.baglaKartOlaylari(projelerim, () => ciz());
 document.addEventListener("oturumDegisti", () => { studyoDoldur(); ciz(); });
 studyoDoldur();
 ciz();
})();
