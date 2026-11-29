/* ================= Ana sayfa: canlı sayılar, Indie Jam + evrim (v5) ================= */
(function () {
  const oyunlar = IV.oyunlariGetir();
  const gonderiler = IV.oku("indieverse_gonderiler", []);
  const hesaplar = IV.oku("indieverse_hesaplar", []);
  const oy = oyunlar.reduce((t, o) => t + Object.keys(o.oylar || {}).length, 0);
  const yorum = oyunlar.reduce((t, o) => t + (o.yorumlar || []).length, 0)
    + gonderiler.reduce((t, g) => t + (g.yorumlar || []).length, 0);

  function say(id, hedef) {
    const el = document.getElementById(id);
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !hedef) { el.textContent = hedef; return; }
    const sure = 900, bas = performance.now();
    (function adim(t) {
      const k = Math.min(1, (t - bas) / sure);
      el.textContent = Math.round(hedef * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(adim);
    })(bas);
  }
  say("statOyun", oyunlar.length);
  say("statOy", oy);
  say("statYorum", yorum);
  say("statUye", hesaplar.length);

  /* Öne çıkan oyun: gerçek verilerden güvenilir puanı en yüksek oyun */
  const kutu = document.getElementById("haftaninOyunu");
  if (kutu) {
    const C = IV.genelOrtalama(oyunlar);
    const sirali = oyunlar.filter(o => IV.ortalama(o).adet > 0)
      .sort((a, b) => IV.agirlikliPuan(b, C) - IV.agirlikliPuan(a, C));
    const o = sirali[0] || oyunlar[0];
    if (o) {
      const p = IV.ortalama(o);
      kutu.innerHTML = `
        <span class="etiket durum">${IV.ikon("kupa", 13)} Haftanın Oyunu</span>
        <h3><a class="oyun-baslik-link" href="oyun.html?id=${encodeURIComponent(o.id)}">${IV.temiz(o.ad)}</a></h3>
        <p class="studyo">${IV.temiz(o.studyo)} · ${IV.temiz(IV.turler[o.tur] || o.tur)}</p>
        <p>${IV.temiz(o.aciklama)}</p>
        <p class="puan-bilgi">${p.adet ? `<span class="puan-sayi" style="font-size:1.3rem;">${p.ort.toFixed(1)}</span> ★ · ${p.adet} oy · güvenilir puan ${IV.agirlikliPuan(o, C).toFixed(2)}` : "İlk puanı sen ver!"}</p>
        <a class="buton" href="oyun.html?id=${encodeURIComponent(o.id)}">Oyunu İncele →</a>`;
    } else {
      kutu.innerHTML = `
        <span class="etiket durum">${IV.ikon("roket", 13)} Vitrin Seni Bekliyor</span>
        <h3>Henüz vitrinde yayınlanmış oyun yok</h3>
        <p class="puan-bilgi">Tüm örnek içerikler temizlendi. Geliştirici Paneli üzerinden ilk gerçek bağımsız oyunu yayınla ve vitrinin ilk yıldızı ol.</p>
        <a class="buton" href="gelistirici.html">${IV.ikon("arac", 15)} İlk Oyunu Yayınla →</a>`;
    }
  }

  /* Aylık Indie Jam geri sayımı (ejderha-cerceve.jpg vitrini) */
  const jamSayac = document.getElementById("jamSayac");
  const jamKatilim = document.getElementById("jamKatilim");
  if (jamSayac) {
    const simdi = new Date();
    const aySonu = new Date(simdi.getFullYear(), simdi.getMonth() + 1, 0, 23, 59, 59);
    function guncelle() {
      const fark = Math.max(0, aySonu - Date.now());
      const gun = Math.floor(fark / 864e5);
      const saat = Math.floor((fark % 864e5) / 36e5);
      const dk = Math.floor((fark % 36e5) / 6e4);
      jamSayac.textContent = gun + " gün · " + saat + " saat · " + dk + " dk kaldı";
    }
    guncelle();
    setInterval(guncelle, 30000);
  }
  if (jamKatilim) {
    const adaylar = IV.jamAdaylari();
    jamKatilim.textContent = adaylar.length ? adaylar.length + " oyun yarışmaya katıldı" : "Henüz aday yok — ilk katılan sen ol!";
  }


  /* Ortak Topluluk Hedefi (Ev Ruhu) */
  const ortakHedef = document.getElementById("ortakHedef");
  if (ortakHedef) {
    const sohbetObj = IV.oku("indieverse_sohbet", {});
    const sohbetAdet = Object.values(sohbetObj).reduce((t, d) => t + (Array.isArray(d) ? d.length : 0), 0);
    const toplamKatki = oyunlar.length * 3 + oy + yorum + gonderiler.length * 2 + sohbetAdet;
    const hedef = 25;
    const yuzde = Math.min(100, Math.round((toplamKatki / hedef) * 100));
    ortakHedef.innerHTML =
      '<div class="xp-satir"><span><b>' + toplamKatki + ' / ' + hedef + '</b> topluluk katkısı</span><span>%' + yuzde + '</span></div>' +
      '<div class="xp-bar"><div class="xp-dolgu" style="width:' + yuzde + '%"></div></div>' +
      '<p class="puan-bilgi" style="margin-top:8px;">' +
        (yuzde >= 100
          ? 'Haftalık hedef tamamlandı! Tüm IndieVerse ailesine tebrikler.'
          : 'Oyun ekle, puan ver, toplulukta paylaş ya da sohbet odalarına katıl — birlikte hedefe ulaşalım.') +
      '</p>';
  }

  /* Evrim yolculuğu kartları (XP eşiği + evrim şartı + açılan ödül) */
  const yol = document.getElementById("seviyeIzgara");
  if (yol) {
    yol.innerHTML = IV.seviyeler.map((s, k) => {
      const odul = IV.AYRICALIKLAR && IV.AYRICALIKLAR[k] ? IV.AYRICALIKLAR[k].ad : "";
      return `
        <article class="seviye-kart">
          <span class="sira">${k + 1}</span>
          <img src="${IV.rozetUrl(s)}" alt="${IV.temiz(s.ad)}" loading="lazy">
          <h3>${IV.temiz(s.ad)}</h3>
          <p class="seviye-esik">${s.esik} XP</p>
          ${s.sartMetin ? `<p class="seviye-sart">${IV.ikon("kilit", 12)} ${IV.temiz(s.sartMetin)}</p>` : `<p class="seviye-sart">${IV.ikon("dalga", 12)} Başlangıç formu</p>`}
          ${odul ? `<p class="seviye-odul">${IV.ikon("parilti", 12)} ${IV.temiz(odul)}</p>` : ""}
          <p class="seviye-slogan">“${IV.temiz(s.slogan)}”</p>
          <div class="etiketler">${s.ozellikler.map(o => `<span class="etiket durum">${IV.temiz(o)}</span>`).join("")}</div>
        </article>`;
    }).join("");
  }
})();
