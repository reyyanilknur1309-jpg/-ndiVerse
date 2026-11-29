/* ================= Geliştirici Paneli (v4 Pro) ================= */
(function () {
 const form = document.getElementById("oyunEkleFormu");
 const mesaj = document.getElementById("basariMesaji");
 const projelerim = document.getElementById("projelerim");
 const kapakInput = document.getElementById("kapakDosya");
 const kapakDurum = document.getElementById("kapakDurum");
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
 ? benimkiler.map(o => { const aday = IV.jamAdaylari().includes(o.id); return IV.kartHtml(o, { sil: true, yorumFormu: false }).replace("</article>", '<button type="button" class="ikincil" data-jam="' + o.id + '"' + (aday ? " disabled" : "") + '>' + (aday ? "Derin Su Jam Adayı ✓" : "Derin Su Jam\'e Aday Göster (+5 XP)") + '</button></article>'); }).join("")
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
 secilenKapak = "";
 if (kapakDurum) kapakDurum.textContent = "Boş bırakırsan türüne özel tematik kapak otomatik üretilir.";
 studyoDoldur();
 mesaj.hidden = false;
 setTimeout(() => { mesaj.hidden = true; }, 5000);
 ciz();
 });

 projelerim.addEventListener("click", async e => {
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

 IV.baglaKartOlaylari(projelerim, () => ciz());
 document.addEventListener("oturumDegisti", () => { studyoDoldur(); ciz(); });
 studyoDoldur();
 ciz();
})();
