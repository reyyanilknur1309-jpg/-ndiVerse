/* ================= Oyun detay sayfası + Geliştirici Günlüğü (v5) ================= */
(function () {
  const id = new URLSearchParams(location.search).get("id");
  const kutu = document.getElementById("detay");
  const benzer = document.getElementById("benzer");
  const benzerAlan = document.getElementById("benzer-alan");

  /* Devlog bölümü ekle */
  let devlogAlan = document.getElementById("devlog-alan");
  if (!devlogAlan && benzerAlan) {
    devlogAlan = document.createElement("section");
    devlogAlan.id = "devlog-alan";
    benzerAlan.insertAdjacentElement("beforebegin", devlogAlan);
  }

  let roadmapAlan = document.getElementById("roadmap-alan");
  if (!roadmapAlan && devlogAlan) {
    roadmapAlan = document.createElement("section");
    roadmapAlan.id = "roadmap-alan";
    devlogAlan.insertAdjacentElement("beforebegin", roadmapAlan);
  }

  function ciz() {
    const liste = IV.oyunlariGetir();
    const o = liste.find(x => x.id === id);
    if (!o) {
      kutu.innerHTML = '<div class="bos-mesaj">Oyun bulunamadı. <a href="oyuncu.html">Oyunlara dön</a></div>';
      benzerAlan.hidden = true;
      if (devlogAlan) devlogAlan.hidden = true;
      return;
    }
    benzerAlan.hidden = false;
    document.title = "IndieVerse - " + o.ad;

    const acik = IV.acikKartlar(kutu);
    kutu.innerHTML = IV.kartHtml(o, { detaySayfa: true });
    IV.acikKartlariGeriYukle(kutu, acik);

    if (roadmapAlan) {
      roadmapAlan.hidden = false;
      const kul = IV.oturum();
      const sahibiMi = o.benim && (!o.sahip || !kul || IV.kucuk(o.sahip) === IV.kucuk(kul));
      const adimlar = o.yolHaritasi || [];
      const rmForm = sahibiMi ? `
        <form id="roadmapForm" class="form-izgara" style="margin-bottom:14px;">
          <p><input type="text" name="baslik" placeholder="Aşama adı (örn: Boss Savaşları)" required maxlength="60"></p>
          <p><input type="number" name="yuzde" min="0" max="100" value="50" required placeholder="%"></p>
          <p><button type="submit">${IV.ikon("hedef", 14)} Aşama Ekle</button></p>
        </form>` : "";
      roadmapAlan.innerHTML = `
        <h2>${IV.ikon("hedef", 20)} Geliştirme Yol Haritası</h2>
        <p>Oyunun yapım aşamalarını ve tamamlanma yüzdelerini canlı takip et.</p>
        ${rmForm}
        <div class="roadmap-liste">
          ${adimlar.length ? adimlar.map(a => `
            <div class="roadmap-satir">
              <div class="gorev-ust"><b>${IV.temiz(a.baslik)}</b><span class="odul">%${a.yuzde}</span></div>
              <div class="cubuk"><div style="width:${Math.min(100, Math.max(0, a.yuzde))}%"></div></div>
            </div>`).join("") : '<div class="bos-mesaj">Geliştirici henüz yol haritası paylaşmadı.</div>'}
        </div>`;
      const rf = roadmapAlan.querySelector("#roadmapForm");
      if (rf) {
        rf.addEventListener("submit", e => {
          e.preventDefault();
          const tum = IV.oyunlariGetir();
          const hedef = tum.find(x => x.id === o.id);
          if (!hedef) return;
          hedef.yolHaritasi = hedef.yolHaritasi || [];
          hedef.yolHaritasi.push({ baslik: rf.baslik.value.trim(), yuzde: Number(rf.yuzde.value) || 0 });
          IV.oyunlariKaydet(tum);
          ciz();
        });
      }
    }
    /* Devlog çiz */
    if (devlogAlan) {
      devlogAlan.hidden = false;
      const kul = IV.oturum();
      const sahibiMi = o.benim && (!o.sahip || !kul || IV.kucuk(o.sahip) === IV.kucuk(kul));
      const notlar = o.devlog || [];
      const formHtml = sahibiMi ? `
        <form id="devlogForm" class="devlog-form">
          <div class="form-izgara">
            <p><input type="text" name="surum" placeholder="Sürüm (örn: v0.2)" required maxlength="20"></p>
            <p><input type="text" name="baslik" placeholder="Güncelleme başlığı" required maxlength="80"></p>
          </div>
          <p><textarea name="metin" rows="2" placeholder="Bu güncellemede neler değişti?" required maxlength="400"></textarea></p>
          <button type="submit">${IV.ikon("kalem", 14)} Geliştirici Günlüğü Ekle</button>
        </form>` : "";
      devlogAlan.innerHTML = `
        <h2>${IV.ikon("kalem", 20)} Geliştirici Günlüğü (Devlog)</h2>
        <p>Oyunun sürüm notları ve geliştirme adımları.</p>
        ${formHtml}
        <div class="devlog-liste">
          ${notlar.length ? notlar.map(n => `
            <article class="devlog-kart">
              <div class="devlog-ust"><span class="etiket durum">${IV.temiz(n.surum)}</span><b>${IV.temiz(n.baslik)}</b><small>${new Date(n.zaman).toLocaleDateString("tr-TR")}</small></div>
              <p>${IV.temiz(n.metin)}</p>
            </article>`).join("") : '<div class="bos-mesaj">Henüz geliştirici günlüğü paylaşılmamış.</div>'}
        </div>`;

      const df = devlogAlan.querySelector("#devlogForm");
      if (df) {
        df.addEventListener("submit", e => {
          e.preventDefault();
          const tum = IV.oyunlariGetir();
          const hedef = tum.find(x => x.id === o.id);
          if (!hedef) return;
          hedef.devlog = hedef.devlog || [];
          hedef.devlog.unshift({
            surum: df.surum.value.trim(),
            baslik: df.baslik.value.trim(),
            metin: df.metin.value.trim(),
            zaman: Date.now()
          });
          IV.oyunlariKaydet(tum);
          IV.xpKazan("paylasim", "devlog_" + Date.now());
          ciz();
        });
      }
    }

    const acikB = IV.acikKartlar(benzer);
    const diger = liste.filter(x => x.id !== o.id && x.tur === o.tur).slice(0, 3);
    benzer.innerHTML = diger.length
      ? diger.map(x => IV.kartHtml(x)).join("")
      : '<div class="bos-mesaj">Bu türde başka oyun yok.</div>';
    IV.acikKartlariGeriYukle(benzer, acikB);
  }

  IV.baglaKartOlaylari(kutu, () => ciz());
  IV.baglaKartOlaylari(benzer, () => ciz());
  document.addEventListener("oturumDegisti", ciz);
  ciz();
})();
