/* ================= Profil sayfası (v3) =================
 Gelişmiş seviye barı (I-II-III kademe, seri/kombo çarpanı,
 evrim şartları, 3 uzmanlık dalı), evrim yolculuğu, günlük
 görevler, seri, başarımlar, favoriler, sıralama ve XP geçmişi.
======================================================== */
(function () {
 const profil = document.getElementById("profil");
 const profilAlan = document.getElementById("profil-alan");
 const basarimAlan = document.getElementById("basarim-alan");
 const favoriAlan = document.getElementById("favori-alan");
 const basarimlar = document.getElementById("basarimlar");
 const basarimOzet = document.getElementById("basarimOzet");
 const favoriler = document.getElementById("favoriler");

 const kullanici = IV.oturum();
 if (!kullanici || !IV.hesapBul(kullanici)) {
 profil.innerHTML = '<div class="bos-mesaj">Profilini görmek için <a href="uye.html">giriş yap ya da üye ol</a>. </div>';
 basarimAlan.hidden = true;
 favoriAlan.hidden = true;
 return;
 }
 const hesap = IV.hesapBul(kullanici) || {};

 function yeniBolum(id, hedef, konum) {
 const s = document.createElement("section");
 s.id = id;
 hedef.insertAdjacentElement(konum, s);
 return s;
 }
 const grafikAlan = yeniBolum("istatistik-grafik-alan", profilAlan, "afterend");
 const yolAlan = yeniBolum("yolculuk-alan", grafikAlan, "afterend");
 const ayricalikAlan = yeniBolum("ayricalik-alan", yolAlan, "afterend");
 const gorevAlan = yeniBolum("gorev-alan", ayricalikAlan, "afterend");

 function ayricalikCiz() {
 const d = IV.ayricalikDurumu(kullanici);
 const seciliUnvan = IV.unvanGetir(kullanici);
 const unvanKutu = d.unvanAcik ? `
 <div class="unvan-secici">
 <label for="unvanSec"><b>Özel Profil Unvanın:</b></label>
 <select id="unvanSec">
 <option value="">Unvan yok</option>
 ${IV.UNVANLAR.map(u => `<option value="${IV.temiz(u)}" ${seciliUnvan === u ? "selected" : ""}>${IV.temiz(u)}</option>`).join("")}
 </select>
 </div>` : '<p class="puan-bilgi">Özel profil unvanı <b>Çatlak Yumurta</b> (40 XP) seviyesinde açılır.</p>';

 ayricalikAlan.innerHTML = `
 <h2>${IV.ikon("rozet", 20)} Seviye Ayrıcalıkları</h2>
 <p>Evrim atladıkça hesabında açılan gerçek özellikler ve oy gücü (${d.oyAgirligi}×).</p>
 ${unvanKutu}
 <div class="ayricalik-izgara">
 ${d.liste.map(a => `
 <div class="ayricalik-kart ${a.acik ? "acik" : "kilitli"}">
 <div class="ayr-ust">
 <span>${a.acik ? IV.ikon("onay", 14) : IV.ikon("kilit", 14)} <b>${IV.temiz(a.ad)}</b></span>
 <small>${IV.temiz(IV.seviyeler[a.seviye].ad)}</small>
 </div>
 <p class="puan-bilgi">${IV.temiz(a.aciklama)}</p>
 </div>`).join("")}
 </div>`;
 const uSec = ayricalikAlan.querySelector("#unvanSec");
 if (uSec) {
 uSec.addEventListener("change", () => {
 IV.unvanKaydet(kullanici, uSec.value);
 profilCiz();
 });
 }
 }
 const rafAlan = yeniBolum("raf-alan", favoriAlan, "beforebegin");
 const liderAlan = yeniBolum("lider-alan", favoriAlan, "afterend");
 const gecmisAlan = yeniBolum("gecmis-alan", liderAlan, "afterend");
 const yedekAlan = yeniBolum("yedek-alan", gecmisAlan, "afterend");
 yedekAlan.innerHTML = `
 <h2> Veri Yedekleme & Araçlar</h2>
 <p>Hesabın, XP geçmişin, başarımların ve eklediğin oyunlar bu tarayıcıda saklanır. İstersen tek tıkla JSON yedeği alabilir ya da başka bir tarayıcıya aktarabilirsin.</p>
 <div class="yedek-aksiyon">
 <button type="button" id="veriIndirBtn">⬇ JSON Yedek İndir</button>
 <label class="buton ikincil-buton" for="veriYukleInput" style="cursor:pointer;">⬆ JSON Yedek Yükle</label>
 <input type="file" id="veriYukleInput" accept=".json,application/json" hidden>
 <button type="button" id="ozetPngBtn">Özet Kartımı PNG İndir</button>
      <button type="button" class="ikincil" id="profilTurBtn">Site Turunu Başlat</button>
      <button type="button" class="ikincil" id="profilAzHareketBtn">Hareketi Azalt: Kapalı</button>
      <button type="button" class="ikincil" id="profilKontrastBtn">Yüksek Kontrast: Kapalı</button>
 </div>`;
 yedekAlan.querySelector("#veriIndirBtn").addEventListener("click", () => IV.veriIndir && IV.veriIndir());
 yedekAlan.querySelector("#veriYukleInput").addEventListener("change", e => {
 const d = e.target.files && e.target.files[0];
 if (d && IV.veriYukle) IV.veriYukle(d);
 });
 
  /* ---------- İndirilebilir PNG "IndieVerse Özet Kartı" (Saf Canvas 2D) ---------- */
  function ozetKartIndir() {
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 630;
    const ctx = c.getContext("2d");
    const ist = IV.kullaniciIstatistik(kullanici);
    const o = IV.seviyeOzet(ist.puan, kullanici);
    const seri = IV.seri(kullanici);
    const dallar = IV.uzmanliklar(kullanici);
    const unvan = IV.unvanGetir(kullanici);

    // Arka plan degrade
    const bg = ctx.createLinearGradient(0, 0, 1200, 630);
    bg.addColorStop(0, "#050b24");
    bg.addColorStop(0.55, "#0d1b4a");
    bg.addColorStop(1, "#1a1346");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 630);

    // Yıldızlar
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = "rgba(190,225,255," + (0.2 + (i % 5) * 0.14) + ")";
      ctx.beginPath();
      ctx.arc((i * 197) % 1200, (i * 113) % 630, 1 + (i % 3) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dış çerçeve
    ctx.strokeStyle = o.sv.renk || "#4cc9ff";
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, 1144, 574);

    // Marka başlığı
    ctx.fillStyle = "#8ae0ff";
    ctx.font = "700 22px 'Segoe UI', sans-serif";
    ctx.fillText("INDIEVERSE · OYUNCU ÖZET KARTI", 72, 86);

    // Kullanıcı adı ve unvan
    ctx.fillStyle = "#f1f5ff";
    ctx.font = "800 58px 'Segoe UI', sans-serif";
    ctx.fillText(kullanici, 72, 162);

    ctx.fillStyle = "#9db4dd";
    ctx.font = "600 24px 'Segoe UI', sans-serif";
    const altSatir = (hesap.rol === "gelistirici" ? "Geliştirici" : "Oyuncu") +
      (unvan ? " · " + unvan : "") + " · " + seri.seri + " Günlük Seri";
    ctx.fillText(altSatir, 72, 204);

    // Seviye ve XP
    ctx.fillStyle = o.sv.renk || "#4cc9ff";
    ctx.font = "700 32px 'Segoe UI', sans-serif";
    ctx.fillText("Sv. " + o.seviyeNo + " · " + o.sv.ad + " " + o.kademeRoma + "  (" + ist.puan + " XP)", 72, 272);

    // XP Çubuğu
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(72, 294, 660, 18);
    ctx.fillStyle = o.sv.renk || "#4cc9ff";
    ctx.fillRect(72, 294, Math.max(12, 660 * (o.yuzde / 100)), 18);

    // 3 Uzmanlık Dalı
    dallar.forEach((d, idx) => {
      const y = 368 + idx * 54;
      ctx.fillStyle = "#e8f0ff";
      ctx.font = "600 20px 'Segoe UI', sans-serif";
      ctx.fillText(d.ad + " (" + d.rutbe + " · " + d.xp + " XP)", 72, y);
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.fillRect(72, y + 12, 660, 10);
      ctx.fillStyle = d.renk;
      ctx.fillRect(72, y + 12, Math.max(8, 660 * (d.yuzde / 100)), 10);
    });

    // Alt slogan
    ctx.fillStyle = "#9db4dd";
    ctx.font = "italic 20px Georgia, serif";
    ctx.fillText("“Yeterince hızlı yüzersen ejderhaya dönüşürsün.”", 72, 566);

    function indir() {
      const a = document.createElement("a");
      a.download = "indieverse-ozet-" + IV.kucuk(kullanici) + ".png";
      a.href = c.toDataURL("image/png");
      a.click();
      if (IV.ses) IV.ses("basari");
      IV.bildir("<b>Özet Kartı İndirildi</b><span>PNG profil kartın bilgisayarına kaydedildi.</span>", "xp");
    }

    // Sağ tarafa evrim rozetini çiz
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 820, 155, 290, 290);
      indir();
    };
    img.onerror = indir;
    img.src = IV.rozetUrl(o.sv);
  }

  yedekAlan.querySelector("#ozetPngBtn").addEventListener("click", ozetKartIndir);
  yedekAlan.querySelector("#profilTurBtn").addEventListener("click", () => IV.turBaslat && IV.turBaslat());

  /* ---------- v20: Profilde Canlı Canvas 2D İstatistik Grafikleri ---------- */
  function grafiklerCiz() {
    if (!grafikAlan) return;
    const tum = IV.oyunlariGetir();
    const kim = "u:" + IV.kucuk(kullanici);
    const ben = IV.benKimim ? IV.benKimim() : "";
    const raf = IV.rafGetir ? IV.rafGetir() : {};
    const favlar = IV.favoriler ? IV.favoriler() : [];
    const favSet = new Set(favlar);

    const ilgiliOyunlar = [];
    const turSayac = {};
    const krToplam = { hikaye: 0, gorsel: 0, oynanis: 0, atmosfer: 0 };
    const krAdet = { hikaye: 0, gorsel: 0, oynanis: 0, atmosfer: 0 };
    let toplamSaat = 0;
    let puanlananAdet = 0;

    tum.forEach(o => {
      const oyVar = (o.oylar && (o.oylar[kim] || o.oylar[ben]));
      const d = (o.detaylar && (o.detaylar[kim] || o.detaylar[ben])) || null;
      const rafta = Boolean(raf[o.id]);
      const favoride = favSet.has(o.id);
      if (oyVar) puanlananAdet++;
      if (d) {
        ["hikaye", "gorsel", "oynanis", "atmosfer"].forEach(k => {
          if (Number(d[k]) > 0) { krToplam[k] += Number(d[k]); krAdet[k]++; }
        });
      }
      if (oyVar || rafta || favoride) {
        ilgiliOyunlar.push(o);
        const t = o.tur || "diger";
        turSayac[t] = (turSayac[t] || 0) + 1;
        toplamSaat += Number(o.sure || 0);
      }
    });

    const miniRekor = Number(localStorage.getItem("indieverse_mini_rekor") || 0) || 0;
    const turlerSirali = Object.entries(turSayac).sort((a, b) => b[1] - a[1]);
    const RENKLER = ["#4cc9ff", "#8b6bff", "#7dffb0", "#ffd36b", "#ff7aa2", "#5ef2d6"];

    grafikAlan.innerHTML =
      '<h2>' + IV.ikon("grafik", 20) + ' Oyun İstatistiklerim (Canlı Canvas)</h2>' +
      '<p>Gerçek favori, raf ve puanlamalarından anlık hesaplanan kişisel oyuncu profilin.</p>' +
      '<div class="playtest-ozet">' +
        '<div class="pt-stat"><b>' + ilgiliOyunlar.length + '</b><small>Etkileşimli Oyun</small></div>' +
        '<div class="pt-stat"><b>~' + Math.round(toplamSaat) + ' sa</b><small>Tahmini Oyun Süresi</small></div>' +
        '<div class="pt-stat"><b>' + puanlananAdet + '</b><small>Puanlanan Oyun</small></div>' +
        '<div class="pt-stat"><b>' + miniRekor + '</b><small>Mini Oyun Rekoru</small></div>' +
      '</div>' +
      (ilgiliOyunlar.length === 0
        ? '<div class="bos-mesaj">Henüz favori eklemedin veya oyun puanlamadın. <a href="oyuncu.html">Oyun Keşfet</a> sayfasından birkaç oyun seçtiğinde canlı Canvas grafiklerin burada oluşur.</div>'
        : '<div class="profil-grafik-izgara">' +
            '<div class="grafik-kart">' +
              '<h3>Tür Dağılımı</h3>' +
              '<div class="donut-sarici">' +
                '<canvas id="turDonutCanvas" width="210" height="210"></canvas>' +
                '<div class="donut-lejant">' +
                  turlerSirali.map((item, idx) =>
                    '<div class="lejant-satir"><i style="background:' + RENKLER[idx % RENKLER.length] + '"></i><span>' +
                    IV.temiz(IV.turler[item[0]] || item[0]) + '</span><b>' + item[1] + '</b></div>'
                  ).join("") +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="grafik-kart">' +
              '<h3>4 Kriter Puan Ortalamam</h3>' +
              '<canvas id="kriterBarCanvas" width="340" height="210"></canvas>' +
            '</div>' +
          '</div>');

    if (ilgiliOyunlar.length === 0) return;

    // 1) Donut Chart (Retina Canvas 2D)
    const dc = document.getElementById("turDonutCanvas");
    if (dc) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      dc.width = 210 * dpr; dc.height = 210 * dpr;
      dc.style.width = "210px"; dc.style.height = "210px";
      const ctx = dc.getContext("2d");
      ctx.scale(dpr, dpr);
      const cx = 105, cy = 105, r = 82, icR = 50;
      const toplam = turlerSirali.reduce((s, x) => s + x[1], 0);
      let aci = -Math.PI / 2;
      turlerSirali.forEach((item, idx) => {
        const pay = (item[1] / toplam) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, aci, aci + pay);
        ctx.arc(cx, cy, icR, aci + pay, aci, true);
        ctx.closePath();
        ctx.fillStyle = RENKLER[idx % RENKLER.length];
        ctx.fill();
        aci += pay;
      });
      ctx.fillStyle = "#f1f5ff";
      ctx.font = "700 24px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(toplam), cx, cy + 4);
      ctx.fillStyle = "#9db4dd";
      ctx.font = "500 11px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText("oyun", cx, cy + 20);
    }

    // 2) 4-Criteria Bar Chart (Retina Canvas 2D)
    const bc = document.getElementById("kriterBarCanvas");
    if (bc) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      bc.width = 340 * dpr; bc.height = 210 * dpr;
      bc.style.width = "100%"; bc.style.maxWidth = "340px"; bc.style.height = "210px";
      const ctx = bc.getContext("2d");
      ctx.scale(dpr, dpr);
      const etiketler = [
        { k: "hikaye",   ad: "Hikâye",   c: "#4cc9ff" },
        { k: "gorsel",   ad: "Görsel",   c: "#8b6bff" },
        { k: "oynanis",  ad: "Oynanış",  c: "#7dffb0" },
        { k: "atmosfer", ad: "Atmosfer", c: "#ffd36b" }
      ];
      const maxW = 195;
      etiketler.forEach((e, i) => {
        const y = 26 + i * 44;
        const ort = krAdet[e.k] ? krToplam[e.k] / krAdet[e.k] : 0;
        ctx.fillStyle = "#dce8ff";
        ctx.font = "600 13px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(e.ad, 8, y + 14);
        ctx.fillStyle = "rgba(255,255,255,0.1)";
        ctx.fillRect(92, y, maxW, 18);
        if (ort > 0) {
          ctx.fillStyle = e.c;
          ctx.fillRect(92, y, Math.max(6, (ort / 5) * maxW), 18);
        }
        ctx.fillStyle = "#f1f5ff";
        ctx.font = "700 13px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(ort > 0 ? ort.toFixed(1) + " / 5" : "—", 334, y + 14);
      });
    }
  }

  function erisimButonlariYenile() {
    const b1 = yedekAlan.querySelector("#profilAzHareketBtn");
    const b2 = yedekAlan.querySelector("#profilKontrastBtn");
    if (b1) b1.textContent = "Hareketi Azalt: " + (document.body.classList.contains("az-hareket") ? "Açık" : "Kapalı");
    if (b2) b2.textContent = "Yüksek Kontrast: " + (document.body.classList.contains("yuksek-kontrast") ? "Açık" : "Kapalı");
  }
  yedekAlan.querySelector("#profilAzHareketBtn").addEventListener("click", () => {
    if (window.IVErisim) window.IVErisim.degistir("azHareket");
    erisimButonlariYenile();
  });
  yedekAlan.querySelector("#profilKontrastBtn").addEventListener("click", () => {
    if (window.IVErisim) window.IVErisim.degistir("yuksekKontrast");
    erisimButonlariYenile();
  });
  document.addEventListener("erisimDegisti", erisimButonlariYenile);
  erisimButonlariYenile();


 function renk(ad) {
 let h = 0;
 for (const c of String(ad)) h = (h * 31 + c.charCodeAt(0)) % 360;
 return "hsl(" + h + ", 65%, 45%)";
 }
 function zamanOnce(ts) {
 const dk = Math.floor((Date.now() - ts) / 60000);
 if (dk < 1) return "şimdi";
 if (dk < 60) return dk + " dk önce";
 const sa = Math.floor(dk / 60);
 if (sa < 24) return sa + " saat önce";
 return Math.floor(sa / 24) + " gün önce";
 }

 /* ---------- Profil kartı + v3 Seviye Barı ---------- */
 function profilCiz() {
 const ist = IV.kullaniciIstatistik(kullanici);
 const o = IV.seviyeOzet(ist.puan, kullanici);
 const sv = o.sv;
 const harf = IV.temiz((Array.from(kullanici)[0] || "?").toUpperCase());
 const seri = IV.seri(kullanici);
 const ilgiler = (hesap.ilgi || []).map(t =>
 '<span class="etiket">' + IV.temiz(IV.turler[t] || t) + "</span>").join("");
 const ozellikler = sv.ozellikler.map(x => '<span class="etiket durum">' + IV.temiz(x) + "</span>").join("");

 profil.innerHTML = `
 <div class="yan-kutu">
 <div class="rozet-ortala"><img class="rozet-buyuk" src="${IV.rozetUrl(sv)}" alt="${IV.temiz(sv.ad)}"></div>
 <div class="profil-ust">
 <div class="avatar-kap"><div class="avatar buyuk cerceveli" style="background:${renk(kullanici)};--r:${sv.renk}">${harf}</div>${IV.ayricalikDurumu(kullanici).baloncukCerceve ? `<img class="avatar-baloncuk" src="img/cerceve-baloncuk.png" alt="Baloncuk çerçevesi">` : ""}</div>
 <div>
 <b>${IV.temiz(kullanici)}</b>
 <div class="studyo">${hesap.rol === "gelistirici" ? "Geliştirici" : "Oyuncu"}${IV.unvanGetir(kullanici) ? " · " + IV.temiz(IV.unvanGetir(kullanici)) : ""} · ${seri.seri} günlük seri</div>
 </div>
 </div>
 <p class="seviye-satir"><b>Sv. ${o.seviyeNo} · ${IV.temiz(sv.ad)} ${o.kademeRoma}</b> · ${ist.puan} XP</p>
 <p class="seviye-slogan">“${IV.temiz(sv.slogan)}”</p>
 <div class="etiketler" style="margin-bottom:12px;">${ozellikler}</div>
 ${IV.xpBarHtml(ist.puan, kullanici, { detayli: true })}
 <p class="puan-bilgi" style="margin-top:12px;"> ${ist.paylasim} paylaşım · ${ist.yorum} yorum · ${ist.begeni} tepki · ${IV.ikon("yildiz", 14)} ${ist.puanlanan} oyun puanı · ${ist.detayPuan} detaylı puanlama</p>
 <div class="etiketler" style="margin-top:10px;">${ilgiler}</div>
 <p style="margin-top:14px;"><button type="button" class="ikincil" id="cikisBtn">Çıkış Yap</button></p>
 </div>`;
 }

 /* ---------- Evrim yolculuğu ---------- */
 function yolCiz() {
 const puan = IV.xpToplam(kullanici);
 yolAlan.innerHTML = `
 <h2> Evrim yolculuğu</h2>
 <p>Yedi formun hepsi burada. Her form I, II, III kademelerinden geçer; yeni forma dönüşmek için hem XP eşiği hem evrim şartı gerekir.</p>
 ${IV.yolculukHtml(puan, kullanici)}
 <p class="puan-bilgi" style="margin-top:6px;">XP ve Çarpan Kuralları:</p>
 <div class="xp-kurallar">
 <span class="etiket durum"> Oyun yayınla +8</span>
 <span class="etiket durum"> Paylaşım +4</span>
 <span class="etiket durum"> Ekip ilanı +4</span>
 <span class="etiket durum">${IV.ikon("yildiz", 14)} Oyun puanı +3</span>
 <span class="etiket durum"> 4 Kriter Kritik +3</span>
 <span class="etiket durum"> Yorum +2</span>
 <span class="etiket durum"> 50+ krk inceleme +2</span>
 <span class="etiket durum"> Görev +5</span>
 <span class="etiket durum"> Seri Çarpanı 2×</span>
 <span class="etiket durum"> Kombo Çarpanı 1.5×</span>
 </div>
 <p class="puan-bilgi" style="margin-top:8px;">Aynı gün farklı eylemler yaptıkça Kombo Çarpanın yükselir; spam olmasın diye günlük limitler uygulanır.</p>`;
 }

 /* ---------- Görevler ve seri ---------- */
 function gorevCiz() {
 const gorevler = IV.gunlukGorevler(kullanici);
 const seri = IV.seri(kullanici);
 const carpan = IV.carpanBilgi(kullanici);
 const giris = new Set(IV.xpListe(kullanici).filter(x => x.t === "giris").map(x => IV.gun(x.z)));
 const gunAd = ["Pz", "Pt", "Sa", "Ça", "Pe", "Cu", "Ct"];
 const noktalar = Array.from({ length: 7 }, (_, k) => {
 const ts = Date.now() - (6 - k) * 864e5;
 return '<span class="' + (giris.has(IV.gun(ts)) ? "var" : "") + '" title="' + IV.gun(ts) + '">' + gunAd[new Date(ts).getDay()] + "</span>";
 }).join("");

 gorevAlan.innerHTML = `
 <div class="iki-sutun">
 <div>
 <h2> Bugünün görevleri</h2>
 <p>Her görev +5 XP verir. Yarın yeni görevler gelir.</p>
 ${gorevler.map(g => `
 <div class="gorev ${g.tamam ? "tamam" : ""}">
 <div class="gorev-ust"><b>${g.tamam ? " " : ""}${IV.temiz(g.ad)}</b><span class="odul">${g.tamam ? "Alındı" : "+5 XP"}</span></div>
 <div class="cubuk"><div style="width:${Math.round(g.say / g.hedef * 100)}%"></div></div>
 <small class="puan-bilgi">${g.say} / ${g.hedef}</small>
 </div>`).join("")}
 </div>
 <div class="yan-kutu seri-kutu">
 <h3> Giriş serisi & Çarpan</h3>
 <div class="seri-sayi">${seri.seri}<small class="puan-bilgi"> gün (×${carpan.seriCarpan})</small></div>
 <p class="puan-bilgi">En uzun seri: ${seri.enUzun} gün. Aktif toplam çarpanın: <b>×${carpan.toplam}</b>.</p>
 <div class="seri-noktalar" aria-label="Son 7 gün">${noktalar}</div>
 </div>
 </div>`;
 }

 /* ---------- Başarımlar ---------- */
 function basarimCiz() {
 const B = window.IVBasarim;
 if (!B) return;
 const d = B.durum(kullanici);
 let acilan = 0;
 basarimlar.innerHTML = B.liste.map(b => {
 const deger = Math.min(b.deger(d), b.hedef);
 const tamam = deger >= b.hedef;
 if (tamam) acilan++;
 return `
 <div class="basarim-kart ${tamam ? "acik" : "kilitli"}">
 <span class="b-ikon">${tamam ? IV.ikon(b.ikon, 22) : IV.ikon("kilit", 22)}</span>
 <b>${IV.temiz(b.ad)}</b>
 <p class="puan-bilgi">${IV.temiz(b.aciklama)}</p>
 <div class="ilerleme"><div style="width:${Math.round(deger / b.hedef * 100)}%"></div></div>
 <small class="puan-bilgi">${deger} / ${b.hedef}</small>
 </div>`;
 }).join("");
 basarimOzet.textContent = acilan + " / " + B.liste.length + " başarım açıldı.";
 }

 /* ---------- 4 Durumlu Oyun Rafı ---------- */
 function rafCiz() {
   const raf = IV.rafGetir ? IV.rafGetir() : {};
   const oyunlar = IV.oyunlariGetir();
   const gruplar = [
     { id: "oynuyorum", ad: "Oynuyorum" },
     { id: "bitirdim", ad: "Bitirdim" },
     { id: "istek", ad: "İstek Listesi" },
     { id: "biraktim", ad: "Bıraktım" }
   ];
   const toplam = Object.keys(raf).length;
   rafAlan.innerHTML =
     '<h2>' + IV.ikon("liste", 20) + ' Oyun Rafım</h2>' +
     '<p>Oyun kartlarındaki raf menüsünden işaretlediğin oyunlar burada 4 kategoride toplanır (' + toplam + ' oyun).</p>' +
     '<div class="raf-izgara">' +
     gruplar.map(g => {
       const eslesen = oyunlar.filter(o => raf[o.id] === g.id);
       return '<div class="raf-kutu"><h3>' + g.ad + ' (' + eslesen.length + ')</h3>' +
         (eslesen.length
           ? '<ul>' + eslesen.map(o => '<li><a href="oyun.html?id=' + encodeURIComponent(o.id) + '">' + IV.temiz(o.ad) + '</a></li>').join("") + '</ul>'
           : '<p class="puan-bilgi">Henüz oyun yok.</p>') +
       '</div>';
     }).join("") +
     '</div>';
 }

  /* ---------- Favoriler ---------- */
 function favoriCiz() {
 const acik = IV.acikKartlar(favoriler);
 const idler = IV.favoriler();
 const liste = IV.oyunlariGetir().filter(o => idler.includes(o.id));
 favoriler.innerHTML = liste.length
 ? liste.map(o => IV.kartHtml(o)).join("")
 : '<div class="bos-mesaj">Henüz favorin yok. <a href="oyuncu.html">Oyun Keşfet</a> sayfasında kartlardaki kalp simgesine tıkla.</div>';
 IV.acikKartlariGeriYukle(favoriler, acik);
 }

 /* ---------- Sıralama ve geçmiş ---------- */
 function liderCiz() {
 liderAlan.innerHTML = "<h2> Haftalık sıralama</h2><p>Son 7 günde en çok XP kazananlar. Sadece gerçek kayıtlı üyelerin son 7 günlük XP sıralaması.</p><ol class=\"lider\">" +
 IV.liderler(10).map((x, k) => {
 const sv = IV.seviyeBul(x.toplam, x.ad).sv;
 const ben = IV.kucuk(x.ad) === IV.kucuk(kullanici);
 return '<li class="' + (ben ? "ben" : "") + '"><span class="sira">' + (k + 1) + "." +
 '</span><img src="' + IV.rozetUrl(sv, true) + '" alt=""><span><b>' + IV.temiz(x.ad) + "</b>" +
 (x.demo ? " <small>örnek</small>" : "") + (ben ? " <small>sen</small>" : "") + '</span><span class="xp">' + x.hafta + " XP</span></li>";
 }).join("") + "</ol>";
 }

 function gecmisCiz() {
 const l = IV.xpGecmis(kullanici, 12);
 gecmisAlan.innerHTML = "<h2> XP geçmişi</h2><p>Son kazandığın puanlar ve uygulanan çarpanlar.</p>" + (l.length
 ? '<ul class="gecmis">' + l.map(x => {
 const e = IV.XP_ETIKET[x.t] || ["", x.t];
 const carpanEtiket = x.c && x.c > 1 ? " · ×" + x.c : "";
 return "<li><span>" + e[0] + "</span><span>" + IV.temiz(e[1]) + ' <small>· ' + zamanOnce(x.z) + carpanEtiket + '</small></span><span class="artis">+' + x.m + " XP</span></li>";
 }).join("") + "</ul>"
 : '<div class="bos-mesaj">Henüz XP kazanmadın. Bir oyunu puanla ya da toplulukta paylaşım yap.</div>');
 }

 
  /* ---------- v18: Özel Oyun Listeleri (Backloggd tarzı) ---------- */
  const OZEL_LISTE_KEY = "indieverse_ozel_listeler";
  const ozelAlan = yeniBolum("ozel-liste-alan", rafAlan, "afterend");
  function ozelListelerGetir() {
    const tum = IV.oku(OZEL_LISTE_KEY, {});
    return Array.isArray(tum[IV.kucuk(kullanici)]) ? tum[IV.kucuk(kullanici)] : [];
  }
  function ozelListelerKaydet(arr) {
    const tum = IV.oku(OZEL_LISTE_KEY, {});
    tum[IV.kucuk(kullanici)] = arr;
    IV.yaz(OZEL_LISTE_KEY, tum);
  }
  function ozelListeCiz() {
    if (!ozelAlan) return;
    const listeler = ozelListelerGetir();
    const oyunlar = IV.oyunlariGetir();
    const oMap = new Map(oyunlar.map(o => [o.id, o]));
    ozelAlan.innerHTML =
      '<h2>' + IV.ikon("liste", 20) + ' Özel Oyun Listelerim</h2>' +
      '<p>Kendi tematik listelerini oluştur (örn: “Yağmurlu Gün Oyunları”, “En İyi 5 Korku”).</p>' +
      '<form id="ozelListeForm" class="sohbet-girdi-satir" style="margin-bottom:14px;">' +
        '<input type="text" name="ad" placeholder="Yeni liste adı..." required maxlength="50">' +
        '<button type="submit">Liste Oluştur</button>' +
      '</form>' +
      '<datalist id="profilOyunDL">' + oyunlar.map(o => '<option value="' + IV.temiz(o.ad) + '">').join("") + '</datalist>' +
      (listeler.length
        ? '<div class="ozel-liste-izgara">' + listeler.map(l => `
            <div class="ozel-liste-kart" data-lid="${l.id}">
              <div class="devlog-ust"><b>${IV.temiz(l.ad)}</b><button type="button" class="sil-btn" data-lsil="${l.id}" title="Listeyi sil">${IV.ikon("sil", 13)}</button></div>
              <div class="ozel-liste-oyunlar">
                ${(l.oyunlar || []).length ? l.oyunlar.map(oid => {
                  const o = oMap.get(oid);
                  return o ? `<span class="etiket"><a href="oyun.html?id=${encodeURIComponent(o.id)}">${IV.temiz(o.ad)}</a> <button type="button" class="ol-kaldir" data-oid="${oid}" aria-label="Çıkar">×</button></span>` : "";
                }).join("") : '<small class="bos">Henüz oyun eklenmedi.</small>'}
              </div>
              <form class="ol-ekle-form">
                <input type="text" name="oyun" list="profilOyunDL" placeholder="Oyun ekle..." required>
                <button type="submit" class="ikincil">Ekle</button>
              </form>
            </div>`).join("") + '</div>'
        : '<div class="bos-mesaj">Henüz özel listen yok. Yukarıdan ilk listeni oluştur!</div>');

    ozelAlan.querySelector("#ozelListeForm").addEventListener("submit", e => {
      e.preventDefault();
      const ad = e.target.ad.value.trim();
      if (!ad) return;
      const arr = ozelListelerGetir();
      arr.unshift({ id: "ol" + Date.now(), ad, oyunlar: [] });
      ozelListelerKaydet(arr);
      ozelListeCiz();
    });
    ozelAlan.addEventListener("click", e => {
      const sil = e.target.closest("[data-lsil]");
      if (sil) { ozelListelerKaydet(ozelListelerGetir().filter(x => x.id !== sil.dataset.lsil)); ozelListeCiz(); return; }
      const kaldir = e.target.closest(".ol-kaldir");
      if (kaldir) {
        const lid = kaldir.closest(".ozel-liste-kart").dataset.lid;
        const arr = ozelListelerGetir();
        const l = arr.find(x => x.id === lid);
        if (l) { l.oyunlar = (l.oyunlar || []).filter(id => id !== kaldir.dataset.oid); ozelListelerKaydet(arr); ozelListeCiz(); }
      }
    });
    ozelAlan.addEventListener("submit", e => {
      const f = e.target.closest(".ol-ekle-form");
      if (!f) return;
      e.preventDefault();
      const lid = f.closest(".ozel-liste-kart").dataset.lid;
      const aranan = IV.kucuk(f.oyun.value.trim());
      const o = oyunlar.find(x => IV.kucuk(x.ad) === aranan) || oyunlar.find(x => IV.kucuk(x.ad).includes(aranan));
      if (!o) return;
      const arr = ozelListelerGetir();
      const l = arr.find(x => x.id === lid);
      if (l && !(l.oyunlar || []).includes(o.id)) {
        l.oyunlar = (l.oyunlar || []).concat(o.id);
        ozelListelerKaydet(arr);
        ozelListeCiz();
      }
    });
  }

  function hepsiniCiz() { profilCiz(); grafiklerCiz();
 yolCiz(); ayricalikCiz(); gorevCiz(); basarimCiz(); rafCiz(); ozelListeCiz(); favoriCiz(); liderCiz(); gecmisCiz(); }

 profil.addEventListener("click", e => {
 if (!e.target.closest("#cikisBtn")) return;
 localStorage.removeItem("indieverse_oturum");
 location.href = "uye.html";
 });

 IV.baglaKartOlaylari(favoriler, () => hepsiniCiz());
 document.addEventListener("favoriDegisti", () => { profilCiz(); basarimCiz(); favoriCiz(); });
 document.addEventListener("rafDegisti", rafCiz);
  document.addEventListener("xpDegisti", hepsiniCiz);
 window.addEventListener("storage", hepsiniCiz);
 hepsiniCiz();
})();
