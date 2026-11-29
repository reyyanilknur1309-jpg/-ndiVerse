/* ================= IndieVerse Sohbet Salonu & Ekip Ağı (v8) =================
   Oyuncular ve geliştiriciler için ev sıcaklığında 10 odalı sohbet platformu:
   - Ortak Zevk Odaları (#tanisma-salonu, #korku-geceleri, #cozy-kosesi, #hikaye-ve-rpg, #piksel-ve-retro)
   - Geliştirici Atölyeleri (#genel-gelistirme, #programci, #muzik-ve-ses, #cizer-ve-sanat, #tasarim)
   - İlgi alanına göre oda önerisi, mesaja yanıt (alıntı), suluboya sticker tepkileri,
     oda içi arama, ||spoiler|| desteği, kendi mesajını silme ve ekip ilanları.
============================================================================== */
(function () {
  const SOHBET = "indieverse_sohbet";
  const ILAN = "indieverse_ilanlar";
  const STICKERLAR = [
    { id: "kalp", ad: "Su Kalbi" },
    { id: "ates", ad: "Ejder Alevi" },
    { id: "parilti", ad: "Kristal Yıldız" },
    { id: "ejder", ad: "Su Ejderi" }
  ];

  const ODALAR = [
    { id: "tanisma",  grup: "Ortak Zevk Odaları", ad: "# tanışma-salonu",   ilgi: "",        aciklama: "IndieVerse evine hoş geldin! Kendini tanıt, şu an hangi oyunu oynadığını veya geliştirdiğini paylaş." },
    { id: "korku",    grup: "Ortak Zevk Odaları", ad: "# korku-geceleri",   ilgi: "korku",   aciklama: "Karanlık atmosfer, psikolojik gerilim ve gizemli bağımsız yapımlar." },
    { id: "cozy",     grup: "Ortak Zevk Odaları", ad: "# cozy-köşesi",      ilgi: "strateji",aciklama: "Sakin, huzurlu, kahve eşliğinde oynanan indie oyunlar ve sohbet." },
    { id: "rpg",      grup: "Ortak Zevk Odaları", ad: "# hikâye-ve-rpg",    ilgi: "rpg",     aciklama: "Derin senaryolar, karakter gelişimi ve rol yapma oyunları üzerine tartışmalar." },
    { id: "piksel",   grup: "Ortak Zevk Odaları", ad: "# piksel-ve-retro",  ilgi: "platform",aciklama: "Piksel sanat, metroidvania ve retro platform severlerin buluşma noktası." },
    { id: "genel",    grup: "Geliştirici Atölyeleri", ad: "# genel-geliştirme", ilgi: "",    aciklama: "Oyun fikirleri, motor seçimi ve bağımsız geliştirme sohbetleri." },
    { id: "programci",grup: "Geliştirici Atölyeleri", ad: "# programcı",        ilgi: "",    aciklama: "Unity, Godot, Unreal, kod mimarisi ve hata ayıklama yardımlaşması." },
    { id: "muzik",    grup: "Geliştirici Atölyeleri", ad: "# müzik-ve-ses",     ilgi: "",    aciklama: "Oyun müzikleri, ses tasarımı ve atmosfer oluşturma." },
    { id: "cizer",    grup: "Geliştirici Atölyeleri", ad: "# çizer-ve-sanat",   ilgi: "",    aciklama: "Konsept tasarım, suluboya, 2D/3D sanat ve animasyon paylaşımları." },
    { id: "tasarim",  grup: "Geliştirici Atölyeleri", ad: "# oyun-tasarımı",    ilgi: "",    aciklama: "Bölüm tasarımı, oynanış dengesi ve oyuncu deneyimi (UX)." }
  ];

  let aktifOda = "tanisma";
  let yanitlanan = null; // { id, kisi, ozet }
  let odaArama = "";

  const sohbetKutu = document.getElementById("sohbetKutu");
  const sohbetFormu = document.getElementById("sohbetFormu");
  const ilanFormu = document.getElementById("ilanFormu");
  const ilanListesi = document.getElementById("ilanListesi");

  const kullanici = () => IV.oturum();
  const kimlik = () => IV.kimlikAnahtari();
  const ayni = (a, b) => IV.kucuk(a) === IV.kucuk(b);

  function saat(ts) {
    return new Date(ts).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  }
  function renk(ad) {
    let h = 0;
    for (const c of String(ad)) h = (h * 31 + c.charCodeAt(0)) % 360;
    return "hsl(" + h + ", 62%, 44%)";
  }
  function uyari(baslik, metin) {
    IV.bildir("<b>" + IV.temiz(baslik) + "</b><span>" + IV.temiz(metin) + "</span>", "uyari");
  }
  function adAlani(form) {
    const me = kullanici();
    if (me) { form.kisi.value = me; form.kisi.readOnly = true; }
    else { form.kisi.readOnly = false; }
  }

  /* ---------- Sohbet Veri Yönetimi ---------- */
  function sohbetGetir() {
    let m = IV.oku(SOHBET, null);
    if (!m || Array.isArray(m)) {
      m = Array.isArray(m) ? { genel: m } : {};
      IV.yaz(SOHBET, m);
    }
    ODALAR.forEach(o => {
      m[o.id] = (m[o.id] || []).map((x, idx) => {
        if (!x.id) x.id = "m_" + o.id + "_" + idx + "_" + (x.zaman || 0);
        x.tepkiler = x.tepkiler || {};
        return x;
      });
    });
    return m;
  }

  /* ---------- Gelişmiş Sohbet Arayüzü (Sol Oda Listesi + Üst Oda Bilgisi + Arama) ---------- */
  const sohbetSarici = sohbetKutu.parentNode;

  const odaBilgi = document.createElement("div");
  odaBilgi.className = "oda-baslik-cubuk";
  odaBilgi.innerHTML =
    '<div><b id="odaAd"></b><p id="odaAciklama" class="puan-bilgi"></p></div>' +
    '<input type="text" id="odaAraInput" class="oda-ara" placeholder="Odada ara...">';

  const oneriSerit = document.createElement("div");
  oneriSerit.id = "odaOneriSerit";
  oneriSerit.className = "oda-oneri";

  const kanalPanel = document.createElement("div");
  kanalPanel.className = "oda-gruplari";
  const gruplar = ["Ortak Zevk Odaları", "Geliştirici Atölyeleri"];
  kanalPanel.innerHTML = gruplar.map(g =>
    '<div class="oda-grup"><small>' + g + '</small><div class="sekmeler" role="tablist">' +
      ODALAR.filter(o => o.grup === g).map(o =>
        '<button type="button" class="sekme' + (o.id === aktifOda ? " aktif" : "") + '" role="tab" data-kanal="' + o.id + '">' + o.ad + '</button>'
      ).join("") +
    '</div></div>'
  ).join("");

  const yanitBar = document.createElement("div");
  yanitBar.id = "sohbetYanitBar";
  yanitBar.className = "yanit-uyari";
  yanitBar.hidden = true;

  sohbetSarici.insertBefore(oneriSerit, sohbetKutu);
  const durumBar = document.createElement("div");
  durumBar.className = "durum-sec-bar";
  durumBar.innerHTML =
    '<label for="durumSec" class="puan-bilgi">Şu anki durumun:</label>' +
    '<select id="durumSec"><option value="">Durum seç...</option>' +
      (IV.DURUMLAR || []).map(d => '<option value="' + IV.temiz(d) + '">' + IV.temiz(d) + '</option>').join("") +
    '</select>' +
    '<button type="button" class="ikincil mini" id="lfgBtn">Birlikte Oynayalım Kartı Aç</button>';
  sohbetSarici.insertBefore(durumBar, oneriSerit);

  const durumSec = durumBar.querySelector("#durumSec");
  function durumYenile() {
    const me = kullanici();
    durumSec.disabled = !me;
    durumSec.value = me && IV.durumGetir ? IV.durumGetir(me) : "";
  }
  durumSec.addEventListener("change", () => {
    const me = kullanici();
    if (me && IV.durumKaydet) {
      IV.durumKaydet(me, durumSec.value);
      IV.bildir("<b>Durum güncellendi</b><span>" + IV.temiz(durumSec.value || "Temizlendi") + "</span>", "xp");
    }
  });
  durumBar.querySelector("#lfgBtn").addEventListener("click", () => {
    sohbetFormu.metin.value = "[Birlikte Oynayalım] Bu akşam saat 21:00'de birlikte oyun/demo denemek isteyen var mı?";
    sohbetFormu.metin.focus();
  });
  durumYenile();

  if (IV.gununSorusu) {
    const soru = IV.gununSorusu();
    const gsAg = document.createElement("div");
    gsAg.id = "gununSorusuAg";
    gsAg.className = "gunun-sorusu";
    gsAg.innerHTML =
      '<div><span class="etiket durum">' + IV.ikon("ampul", 13) + ' Bugünün Sorusu</span>' +
      '<p>' + IV.temiz(soru) + '</p></div>' +
      '<button type="button" class="ikincil mini" id="gsAgBtn">Sohbette Cevapla</button>';
    sohbetSarici.insertBefore(gsAg, durumBar);
    gsAg.querySelector("#gsAgBtn").addEventListener("click", () => {
      sohbetFormu.metin.value = "[Günün Sorusu] ";
      sohbetFormu.metin.focus();
    });
  }

  sohbetSarici.insertBefore(kanalPanel, sohbetKutu);
  sohbetSarici.insertBefore(odaBilgi, sohbetKutu);
  sohbetFormu.insertBefore(yanitBar, sohbetFormu.firstChild);

  const odaAdEl = odaBilgi.querySelector("#odaAd");
  const odaAciklamaEl = odaBilgi.querySelector("#odaAciklama");
  const odaAraInput = odaBilgi.querySelector("#odaAraInput");

  function oneriGuncelle() {
    const me = kullanici();
    const h = me ? IV.hesapBul(me) : null;
    if (!h || !h.ilgi || !h.ilgi.length) {
      oneriSerit.innerHTML = '<span class="puan-bilgi">Ortak zevkteki insanlarla buluşmak için aşağıdan ilgini çeken odayı seçebilirsin.</span>';
      return;
    }
    const eslesen = ODALAR.filter(o => o.ilgi && h.ilgi.includes(o.ilgi));
    if (!eslesen.length) { oneriSerit.innerHTML = ""; return; }
    oneriSerit.innerHTML = '<span class="puan-bilgi">İlgi alanına göre önerilen odalar:</span> ' +
      eslesen.map(o => '<button type="button" class="ikincil mini" data-kanal="' + o.id + '">' + o.ad + '</button>').join(" ");
  }

  function yanitBarCiz() {
    if (!yanitlanan) { yanitBar.hidden = true; yanitBar.innerHTML = ""; return; }
    yanitBar.hidden = false;
    yanitBar.innerHTML = '↩ <b>' + IV.temiz(yanitlanan.kisi) + '</b> mesajına yanıt veriyorsun: “' +
      IV.temiz(yanitlanan.ozet) + '” <button type="button" class="link-btn" id="yanitIptalBtn">Vazgeç</button>';
  }

  function sohbetCiz() {
    const oda = ODALAR.find(o => o.id === aktifOda) || ODALAR[0];
    odaAdEl.textContent = oda.ad;
    odaAciklamaEl.textContent = oda.aciklama;
    sohbetFormu.metin.placeholder = oda.ad + " odasına yaz... (||spoiler|| kullanabilirsin)";

    const tum = sohbetGetir()[aktifOda] || [];
    const q = IV.kucuk(odaArama).trim();
    const mesajlar = q
      ? tum.filter(m => IV.kucuk(m.kisi + " " + m.metin).includes(q))
      : tum;
    const me = kullanici();
    const kim = kimlik();

    sohbetKutu.innerHTML = mesajlar.length
      ? mesajlar.map(m => {
          const sv = IV.yazarRozet(m.kisi);
          const unvan = IV.unvanGetir ? IV.unvanGetir(m.kisi) : "";
          const h = IV.hesapBul(m.kisi);
          const rolEtiket = h ? (h.rol === "gelistirici" ? "Geliştirici" : "Oyuncu") : "";
          const harf = IV.temiz((Array.from(String(m.kisi).trim())[0] || "?").toUpperCase());
          const benim = me && ayni(m.kisi, me);

          const alinti = m.yanit
            ? '<div class="mesaj-alinti">↩ <b>' + IV.temiz(m.yanit.kisi) + ':</b> ' + IV.temiz(m.yanit.ozet) + '</div>' : "";

          const tepkiler = STICKERLAR.map(st => {
            const dizi = m.tepkiler[st.id] || [];
            const secili = dizi.includes(kim);
            return '<button type="button" class="mesaj-tepki' + (secili ? " aktif" : "") + '" data-m-id="' + m.id + '" data-st="' + st.id + '" title="' + st.ad + '">' +
              '<img class="sticker-mini" src="img/sticker-' + st.id + '.png" alt="' + st.ad + '">' +
              (dizi.length ? '<span>' + dizi.length + '</span>' : '') + '</button>';
          }).join("");

          const icerik = IV.spoilerHtml ? IV.spoilerHtml(IV.temiz(m.metin)) : IV.temiz(m.metin);

          return '<div class="mesaj-kart">' +
            '<div class="avatar kucuk" style="background:' + renk(m.kisi) + '">' + harf + '</div>' +
            '<div class="mesaj-icerik">' +
              '<div class="mesaj-ust">' +
                '<button type="button" class="kisi-link" data-profil="' + IV.temiz(m.kisi) + '">' + IV.temiz(m.kisi) + '</button>' +
                (sv ? '<img class="g-rozet" src="' + IV.rozetUrl(sv, true) + '" alt="" title="' + IV.temiz(sv.ad) + '">' : '') +
                (rolEtiket ? '<span class="etiket mini-etiket">' + rolEtiket + '</span>' : '') +
                (unvan ? '<span class="etiket durum mini-etiket">' + IV.temiz(unvan) + '</span>' : '') +
                '<small>' + saat(m.zaman) + '</small>' +
              '</div>' +
              alinti +
              '<p class="mesaj-yazi">' + icerik + '</p>' +
              '<div class="mesaj-alt">' +
                tepkiler +
                '<button type="button" class="link-btn" data-m-yanit="' + m.id + '">↩ Yanıtla</button>' +
                (benim ? '<button type="button" class="link-btn" data-m-sil="' + m.id + '">Sil</button>' : '') +
              '</div>' +
            '</div></div>';
        }).join("")
      : '<div class="bos-mesaj">' + (q ? 'Aramana uyan mesaj bulunamadı.' : oda.ad + ' odasında henüz mesaj yok. İlk selamı sen ver!') + '</div>';
    sohbetKutu.scrollTop = sohbetKutu.scrollHeight;
  }

  function odayaGec(id) {
    if (!ODALAR.some(o => o.id === id)) return;
    aktifOda = id;
    yanitlanan = null;
    yanitBarCiz();
    kanalPanel.querySelectorAll(".sekme").forEach(x => x.classList.toggle("aktif", x.dataset.kanal === id));
    if (IV.ses) IV.ses("tik");
    sohbetCiz();
  }

  kanalPanel.addEventListener("click", e => {
    const b = e.target.closest("[data-kanal]");
    if (b) odayaGec(b.dataset.kanal);
  });
  oneriSerit.addEventListener("click", e => {
    const b = e.target.closest("[data-kanal]");
    if (b) odayaGec(b.dataset.kanal);
  });
  odaAraInput.addEventListener("input", () => { odaArama = odaAraInput.value; sohbetCiz(); });

  yanitBar.addEventListener("click", e => {
    if (e.target.closest("#yanitIptalBtn")) { yanitlanan = null; yanitBarCiz(); }
  });

  sohbetKutu.addEventListener("click", async e => {
    const pr = e.target.closest("[data-profil]");
    if (pr && IV.miniProfilAc) { IV.miniProfilAc(pr.dataset.profil); return; }
    const tp = e.target.closest("[data-st]");
    if (tp) {
      const tum = sohbetGetir();
      const m = tum[aktifOda].find(x => x.id === tp.dataset.mId);
      if (!m) return;
      const st = tp.dataset.st;
      const kim = kimlik();
      m.tepkiler[st] = m.tepkiler[st] || [];
      const i = m.tepkiler[st].indexOf(kim);
      if (i >= 0) m.tepkiler[st].splice(i, 1);
      else { m.tepkiler[st].push(kim); if (IV.ses) IV.ses("tik"); }
      IV.yaz(SOHBET, tum);
      sohbetCiz();
      return;
    }

    const yn = e.target.closest("[data-m-yanit]");
    if (yn) {
      const m = sohbetGetir()[aktifOda].find(x => x.id === yn.dataset.mYanit);
      if (!m) return;
      yanitlanan = { id: m.id, kisi: m.kisi, ozet: m.metin.slice(0, 60) + (m.metin.length > 60 ? "..." : "") };
      yanitBarCiz();
      sohbetFormu.metin.focus();
      return;
    }

    const sil = e.target.closest("[data-m-sil]");
    if (sil) {
      const me = kullanici();
      const tum = sohbetGetir();
      const m = tum[aktifOda].find(x => x.id === sil.dataset.mSil);
      if (!m || !me || !ayni(m.kisi, me)) return;
      const onay = IV.onay
        ? await IV.onay("Bu mesajı odadan silmek istediğine emin misin?", { baslik: "Mesajı Sil", onayYazi: "Sil", tehlikeli: true })
        : confirm("Bu mesajı silmek istediğine emin misin?");
      if (!onay) return;
      tum[aktifOda] = tum[aktifOda].filter(x => x.id !== m.id);
      IV.yaz(SOHBET, tum);
      sohbetCiz();
    }
  });

  sohbetFormu.addEventListener("submit", e => {
    e.preventDefault();
    if (!IV.hizSiniri("sohbet", 1500)) { uyari("Biraz yavaş", "Mesajlar arasında kısa bir ara ver."); return; }
    const metin = sohbetFormu.metin.value.trim();
    const kisi = kullanici() || sohbetFormu.kisi.value.trim();
    if (!kisi || !metin) return;
    const tum = sohbetGetir();
    const yeni = {
      id: "m_" + Date.now(),
      kisi,
      metin,
      zaman: Date.now(),
      tepkiler: {}
    };
    if (yanitlanan) {
      yeni.yanit = yanitlanan;
      if (!ayni(yanitlanan.kisi, kisi)) IV.bildirimEkle(yanitlanan.kisi, kisi + " sohbette mesajına yanıt verdi.");
    }
    tum[aktifOda].push(yeni);
    tum[aktifOda] = tum[aktifOda].slice(-120);
    IV.yaz(SOHBET, tum);
    IV.xpKazan("yorum", yeni.id);
    yanitlanan = null;
    yanitBarCiz();
    sohbetFormu.metin.value = "";
    sohbetCiz();
  });

  /* ---------- Ekip İlanları ---------- */
  const filtre = document.createElement("div");
  filtre.className = "ilan-filtre";
  filtre.innerHTML =
    '<select id="rolFiltre" aria-label="Role göre filtrele"><option value="">Tüm roller</option></select>' +
    '<label><input type="checkbox" id="sadeceAcik" checked> Sadece açık ilanlar</label>';
  ilanListesi.parentNode.insertBefore(filtre, ilanListesi);
  const rolFiltre = filtre.querySelector("#rolFiltre");
  const sadeceAcik = filtre.querySelector("#sadeceAcik");

  function ilanGetir() {
    let l = IV.oku(ILAN, null);
    if (!l) {
      l = [];
      IV.yaz(ILAN, l);
    }
    l.forEach((i, k) => {
      if (!i.id) i.id = "i" + k + "_" + i.zaman;
      if (i.acik === undefined) i.acik = true;
      i.basvuranlar = i.basvuranlar || [];
    });
    return l;
  }

  function rolSecenekleri(liste) {
    const secili = rolFiltre.value;
    const roller = [...new Set(liste.map(i => i.rol.trim()))].sort((a, b) => a.localeCompare(b, "tr"));
    rolFiltre.innerHTML = '<option value="">Tüm roller</option>' +
      roller.map(r => '<option value="' + IV.temiz(IV.kucuk(r)) + '">' + IV.temiz(r) + "</option>").join("");
    rolFiltre.value = roller.some(r => IV.kucuk(r) === secili) ? secili : "";
  }

  function ilanCiz() {
    const tum = ilanGetir();
    rolSecenekleri(tum);
    const me = kullanici();
    const liste = tum.filter(i =>
      (!rolFiltre.value || IV.kucuk(i.rol.trim()) === rolFiltre.value) && (!sadeceAcik.checked || i.acik));

    ilanListesi.innerHTML = liste.length
      ? liste.map(i => {
          const sv = IV.yazarRozet(i.kisi);
          const benim = me && ayni(i.kisi, me);
          const basvurdu = me && i.basvuranlar.some(b => ayni(b, me));
          let aksiyon = "";
          if (benim) {
            aksiyon = '<button type="button" class="ikincil" data-durum="' + i.id + '">' + (i.acik ? "İlanı kapat" : "Yeniden aç") + "</button>" +
              '<button type="button" class="ikincil" data-ilan-sil="' + i.id + '">Sil</button>';
          } else if (i.acik) {
            aksiyon = '<button type="button" class="' + (basvurdu ? "ikincil" : "") + '" data-basvur="' + i.id + '">' +
              (basvurdu ? "✓ Başvurdun (geri çek)" : "Başvur") + "</button>";
          } else {
            aksiyon = '<span class="puan-bilgi">Bu ilan kapandı.</span>';
          }
          const sayi = '<span class="puan-bilgi">' + i.basvuranlar.length + " başvuru</span>";
          const liste2 = benim && i.basvuranlar.length
            ? '<p class="basvuranlar">Başvuranlar: ' + i.basvuranlar.map(IV.temiz).join(", ") + "</p>" : "";
          return '<div class="ilan' + (i.acik ? "" : " kapali") + '">' +
            "<h4>" + IV.temiz(i.rol) + " aranıyor</h4>" +
            '<p class="studyo">' + IV.temiz(i.kisi) +
            (sv ? ' <img class="g-rozet" src="' + IV.rozetUrl(sv, true) + '" alt="" title="' + IV.temiz(sv.ad) + '">' : "") +
            " · " + new Date(i.zaman).toLocaleDateString("tr-TR") + "</p>" +
            "<p>" + IV.temiz(i.metin) + "</p>" + liste2 +
            '<div class="ilan-aksiyon">' + aksiyon + sayi + "</div></div>";
        }).join("")
      : '<div class="bos-mesaj">Henüz ekip ilanı yok. Projene ortak arıyorsan ilk ilanı sen ver!</div>';
  }

  ilanFormu.addEventListener("submit", e => {
    e.preventDefault();
    if (!IV.hizSiniri("ilan", 5000)) { uyari("Biraz yavaş", "Yeni bir ilan için birkaç saniye bekle."); return; }
    const liste = ilanGetir();
    const id = "i" + Date.now();
    liste.unshift({
      id,
      kisi: kullanici() || ilanFormu.kisi.value.trim(),
      rol: ilanFormu.rol.value.trim(),
      metin: ilanFormu.metin.value.trim(),
      zaman: Date.now(), acik: true, basvuranlar: []
    });
    IV.yaz(ILAN, liste);
    IV.xpKazan("ilan", id);
    ilanFormu.reset();
    adAlani(ilanFormu);
    ilanCiz();
  });

  ilanListesi.addEventListener("click", async e => {
    const liste = ilanGetir();
    const me = kullanici();

    const bas = e.target.closest("[data-basvur]");
    if (bas) {
      if (!me) { uyari("Giriş gerekli", "Başvurmak için giriş yapmalısın."); return; }
      const i = liste.find(x => x.id === bas.dataset.basvur);
      if (!i) return;
      const k = i.basvuranlar.findIndex(b => ayni(b, me));
      if (k >= 0) i.basvuranlar.splice(k, 1);
      else {
        i.basvuranlar.push(me);
        IV.bildirimEkle(i.kisi, me + " “" + i.rol + "” ilanına başvurdu.");
      }
      IV.yaz(ILAN, liste);
      ilanCiz();
      return;
    }

    const durum = e.target.closest("[data-durum]");
    if (durum) {
      const i = liste.find(x => x.id === durum.dataset.durum);
      if (!i || !me || !ayni(i.kisi, me)) return;
      i.acik = !i.acik;
      IV.yaz(ILAN, liste);
      ilanCiz();
      return;
    }

    const sil = e.target.closest("[data-ilan-sil]");
    if (sil) {
      const i = liste.find(x => x.id === sil.dataset.ilanSil);
      if (!i || !me || !ayni(i.kisi, me)) return;
      const onay = IV.onay
        ? await IV.onay("Bu ekip ilanını silmek istediğine emin misin?", { baslik: "İlanı Sil", onayYazi: "Sil", tehlikeli: true })
        : confirm("Bu ilanı silmek istediğine emin misin?");
      if (!onay) return;
      IV.yaz(ILAN, liste.filter(x => x.id !== i.id));
      ilanCiz();
    }
  });
  rolFiltre.addEventListener("change", ilanCiz);
  sadeceAcik.addEventListener("change", ilanCiz);

  window.addEventListener("storage", e => {
    if (e.key === SOHBET) sohbetCiz();
    if (e.key === ILAN) ilanCiz();
  });
  document.addEventListener("oturumDegisti", () => { adAlani(sohbetFormu); adAlani(ilanFormu); oneriGuncelle(); ilanCiz(); sohbetCiz(); });

  adAlani(sohbetFormu);
  adAlani(ilanFormu);
  oneriGuncelle();
  sohbetCiz();
  ilanCiz();
})();
