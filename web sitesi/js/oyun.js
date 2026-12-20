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

  let playtestAlan = document.getElementById("playtest-alan");
  if (!playtestAlan && roadmapAlan) {
    playtestAlan = document.createElement("section");
    playtestAlan.id = "playtest-alan";
    roadmapAlan.insertAdjacentElement("beforebegin", playtestAlan);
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


    /* v18: Yapılandırılmış Playtest (Oyun Testi) Raporu & Topluluk Bitirme Süresi */
    if (playtestAlan) {
      playtestAlan.hidden = false;
      const raporlar = Array.isArray(o.playtest) ? o.playtest : [];
      const sureler = Array.isArray(o.sureOylari) ? o.sureOylari : [];
      const ortSure = sureler.length
        ? Math.round((sureler.reduce((t, s) => t + s, 0) / sureler.length) * 10) / 10
        : (o.sure || 0);
      const kontrolIyi = raporlar.filter(r => r.kontrol === "Anlaşılır").length;
      const zorlukDengeli = raporlar.filter(r => r.zorluk === "Dengeli").length;
      const kYuzde = raporlar.length ? Math.round((kontrolIyi / raporlar.length) * 100) : 0;
      const zYuzde = raporlar.length ? Math.round((zorlukDengeli / raporlar.length) * 100) : 0;

      playtestAlan.innerHTML = `
        <h2>${IV.ikon("arac", 20)} Playtest (Oyun Testi) &amp; Bitirme Süresi</h2>
        <p>Oyunu test et: kontroller, zorluk dengesi ve bitirme süren hakkında yapılandırılmış geri bildirim bırak.</p>
        <div class="playtest-ozet">
          <div class="pt-stat"><b>${ortSure ? "~" + ortSure + " saat" : "Belirsiz"}</b><small>Tahmini Bitirme (${sureler.length ? sureler.length + " oyuncu bildirimi" : "katalog tahmini"})</small></div>
          <div class="pt-stat"><b>${raporlar.length ? "%" + kYuzde : "—"}</b><small>Kontroller Anlaşılır (${raporlar.length} test)</small></div>
          <div class="pt-stat"><b>${raporlar.length ? "%" + zYuzde : "—"}</b><small>Zorluk Dengeli</small></div>
        </div>
        <form id="playtestForm" class="playtest-form">
          <div class="form-izgara">
            <p>
              <label>Kontroller &amp; Arayüz:<br>
                <select name="kontrol">
                  <option value="Anlaşılır">Anlaşılır / Akıcı</option>
                  <option value="Geliştirilebilir">Geliştirilebilir</option>
                  <option value="Zor">Karmaşık / Zor</option>
                </select>
              </label>
            </p>
            <p>
              <label>Zorluk Dengesi:<br>
                <select name="zorluk">
                  <option value="Dengeli">Dengeli</option>
                  <option value="Kolay">Çok Kolay</option>
                  <option value="Zor">Çok Zor</option>
                </select>
              </label>
            </p>
          </div>
          <div class="form-izgara">
            <p>
              <label>Senin Bitirme Süren (saat, opsiyonel):<br>
                <input type="number" name="sure" min="1" max="500" placeholder="Örn: 12">
              </label>
            </p>
            <p>
              <label>Test Notu / Bulunan Hata:<br>
                <input type="text" name="not" placeholder="Örn: 2. bölümde kamera takıldı, boss keyifliydi..." required maxlength="240">
              </label>
            </p>
          </div>
          <button type="submit">${IV.ikon("onay", 14)} Playtest Raporu Gönder (+XP)</button>
        </form>
        <div class="devlog-liste" style="margin-top:14px;">
          ${raporlar.length ? raporlar.slice(0, 6).map(r => `
            <article class="devlog-kart">
              <div class="devlog-ust">
                <b>${IV.temiz(r.kisi)}</b>
                <span class="etiket">${IV.temiz(r.kontrol)}</span>
                <span class="etiket durum">${IV.temiz(r.zorluk)}</span>
                ${r.sure ? `<span class="etiket sure-rozet">${IV.ikon("saat", 12)} ${Number(r.sure)} sa</span>` : ""}
                <small>${new Date(r.tarih).toLocaleDateString("tr-TR")}</small>
              </div>
              <p>${IV.temiz(r.not)}</p>
            </article>`).join("") : '<div class="bos-mesaj">Henüz playtest raporu girilmemiş. İlk oyun testini sen yap!</div>'}
        </div>`;

      const pf = playtestAlan.querySelector("#playtestForm");
      if (pf) {
        pf.addEventListener("submit", e => {
          e.preventDefault();
          const tum = IV.oyunlariGetir();
          const hedef = tum.find(x => x.id === o.id);
          if (!hedef) return;
          const kisi = IV.oturum() || "Test Oyuncusu";
          const sureVal = Number(pf.sure.value);
          hedef.playtest = Array.isArray(hedef.playtest) ? hedef.playtest : [];
          hedef.playtest.unshift({
            kisi,
            kontrol: pf.kontrol.value,
            zorluk: pf.zorluk.value,
            sure: sureVal > 0 ? sureVal : 0,
            not: pf.not.value.trim(),
            tarih: Date.now()
          });
          if (sureVal > 0) {
            hedef.sureOylari = Array.isArray(hedef.sureOylari) ? hedef.sureOylari : [];
            hedef.sureOylari.push(sureVal);
            hedef.sure = Math.round((hedef.sureOylari.reduce((a, b) => a + b, 0) / hedef.sureOylari.length) * 10) / 10;
          }
          IV.oyunlariKaydet(tum);
          if (IV.ses) IV.ses("basari");
          IV.xpKazan("yorum", "pt_" + o.id + "_" + Date.now());
          ciz();
        });
      }
    }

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
        <div class="devlog-liste devlog-zaman-cizelgesi">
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
