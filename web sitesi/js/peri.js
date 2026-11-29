/* ================= IndieVerse - Su Perisi Lira (v14 Final) =================
   - Varsayılan olarak sağ altta kendi nilüfer yuvasında oturur (peri-yuva-oturan.png).
   - "İnteraktif Site Turu" başladığında boş nilüfer yuvası (peri-yuva.png) yerinde kalırken
     Lira (peri.png) tam o an tanıtılan bölümün kenarına süzülerek eşlik eder!
   - İsteğe bağlı "Benimle Gez" modunda rastgele ekranı turlamak yerine, sen sayfada aşağı
     indikçe aktif bölümün kenarına nazikçe süzülerek eşlik eder.
============================================================================== */
(function () {
  if (typeof IV === "undefined") return;

  const AYAR_ANAHTAR = "indieverse_peri_ayar";
  const azHareket = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ayar = Object.assign({ gizli: false, eslik: false }, IV.oku(AYAR_ANAHTAR, {}));
  function ayarKaydet() { IV.yaz(AYAR_ANAHTAR, ayar); }

  const sayfa = (location.pathname.split("/").pop() || "index.html").toLowerCase();

  const SAYFA_IPUCLARI = {
    "index.html": [
      "Oyunun ve oyuncuların dünyasına hoş geldin! Ben Lira — yuvama tıklayıp bana istediğini sorabilirsin.",
      "Ruh Hâline Göre Keşfet kartlarıyla tek tıkla moduna uygun oyunlara dalabilirsin.",
      "Farklı eylemler yaptıkça günlük Kombo Çarpanın yükselir ve evrime daha hızlı yaklaşırsın."
    ],
    "oyuncu.html": [
      "Arama kutusuna 'korku', 'piksel' veya 'uzay' yazarak akıllı eşleştirmeyi deneyebilirsin.",
      "Aşağıdaki İkili Oyun Karşılaştırma alanından iki oyunun 4 kriter radarını yan yana kıyasla.",
      "4 kriterin tamamını puanlarsan +3 Kritik XP kazanırsın."
    ],
    "oyun.html": [
      "Hikâye, Görsel, Oynanış ve Atmosfer puanlarını doldurursan +3 Kritik XP kazanırsın.",
      "50 karakterden uzun bir geri bildirim yazarsan ekstra Detaylı İnceleme bonusu gelir."
    ],
    "gelistirici.html": [
      "Oyununu yayınladığında +8 XP kazanır ve 'Yapımcı' başarımını açarsın.",
      "Anahtar kelimeleri zengin yazarsan oyuncular aramalarda oyununu çok daha kolay bulur."
    ],
    "ag.html": [
      "10 farklı oda var: Ortak Zevk Odaları ve Geliştirici Atölyeleri arasında serbestçe geçebilirsin.",
      "Üstteki 'Bugünün Sorusu' kartına tıklayıp sohbeti tek tıkla başlatabilirsin."
    ],
    "topluluk.html": [
      "Paylaşımlarında #etiket, @kullanıcı ve ||spoiler|| kullanabilir, yazar adlarına tıklayıp uyumunu görebilirsin.",
      "Bugün farklı türde eylemler yaparsan Günlük Kombo Çarpanın açılır."
    ],
    "uye.html": [
      "Hesabını açtığında Balık (Sv. 1) olarak başlarsın. Üst üste girişle Seri Çarpanını 2×'e çıkarabilirsin."
    ],
    "profil.html": [
      "Burada Oyun Rafını, 3 uzmanlık dalını, seviye ayrıcalıklarını ve evrim şartlarını takip edebilirsin."
    ]
  };

  /* ---------- 1) Sabit Nilüfer Yuvası (sağ altta her zaman yerinde kalır) ---------- */
  const yuvaSabit = document.createElement("button");
  yuvaSabit.id = "periYuvaSabit";
  yuvaSabit.type = "button";
  yuvaSabit.setAttribute("aria-label", "Lira'yı nilüfer yuvasına geri çağır");
  yuvaSabit.title = "Lira'yı yuvaya çağır";
  yuvaSabit.hidden = true;
  yuvaSabit.innerHTML = '<img src="img/peri-yuva.png" alt="Boş nilüfer yuvası" draggable="false">';
  document.body.appendChild(yuvaSabit);

  /* ---------- 2) Ana Lira Kapsayıcısı ---------- */
  const kap = document.createElement("div");
  kap.id = "periKapsayici";
  kap.className = "peri-yuva-mod";
  kap.innerHTML =
    '<div class="peri-balon" id="periBalon" hidden role="status" aria-live="polite">' +
      '<p id="periBalonMetin"></p>' +
      '<button type="button" class="peri-balon-kapat" aria-label="İpucunu kapat">✕</button>' +
    '</div>' +
    '<div class="peri-panel" id="periPanel" hidden role="dialog" aria-label="Su Perisi Lira Asistanı">' +
      '<div class="peri-panel-ust">' +
        '<div><b>Su Perisi Lira</b><small>IndieVerse Akıllı Rehberi</small></div>' +
        '<button type="button" class="peri-kapat" aria-label="Yardımı kapat">✕</button>' +
      '</div>' +
      '<form class="peri-sor-form" id="periSorForm">' +
        '<input type="text" id="periSorInput" placeholder="Lira\'ya sor... (örn: kaç XP kaldı, korku öner)" maxlength="80" autocomplete="off">' +
        '<button type="submit" aria-label="Sor">' + IV.ikon("gonder", 14) + '</button>' +
      '</form>' +
      '<div class="peri-cevap" id="periCevap"></div>' +
      '<div class="peri-sorular">' +
        '<button type="button" data-soru="evrim">' + IV.ikon("kalkan", 14) + ' Sonraki evrimim için ne lazım?</button>' +
        '<button type="button" data-soru="oner">' + IV.ikon("pusula", 14) + ' Bu akşam ne oynasam?</button>' +
        '<button type="button" data-soru="gorev">' + IV.ikon("hedef", 14) + ' Bugünkü görevlerim neler?</button>' +
        '<button type="button" data-soru="seviye">' + IV.ikon("simsek", 14) + ' Seviye barı ve ödüller nasıl çalışır?</button>' +
        '<button type="button" data-aksiyon="ses">' + IV.ikon("sesAcik", 14) + ' Lira\'yı Dinle (Sesli Karşılama)</button>' +
        '<button type="button" data-aksiyon="tur">' + IV.ikon("parilti", 14) + ' İnteraktif Site Turu Başlat</button>' +
      '</div>' +
      '<div class="peri-kisayollar">' +
        '<a href="oyuncu.html">Keşfet</a>' +
        '<a href="topluluk.html">Topluluk</a>' +
        '<a href="profil.html">Profilim</a>' +
      '</div>' +
      '<div class="peri-kontroller">' +
        '<button type="button" id="periEslikBtn"></button>' +
        '<button type="button" id="periAraBtn">' + IV.ikon("arama", 13) + ' Ara</button>' +
        '<button type="button" id="periGizleBtn">Küçült</button>' +
      '</div>' +
    '</div>' +
    '<button type="button" class="peri-yuva-btn" id="periGovde" aria-label="Su Perisi Lira — yardım için tıkla">' +
      '<span class="peri-aura"></span>' +
      '<img class="peri-img-oturan" src="img/peri-yuva-oturan.png" alt="Nilüfer yuvasında oturan Su Perisi Lira" draggable="false">' +
      '<img class="peri-img-bos" src="img/peri-yuva.png" alt="" aria-hidden="true" draggable="false">' +
      '<img class="peri-img-ucan" src="img/peri.png" alt="" aria-hidden="true" draggable="false">' +
    '</button>';
  document.body.appendChild(kap);

  /* Küçültülmüş çağırma düğmesi */
  const kure = document.createElement("button");
  kure.id = "periKure";
  kure.type = "button";
  kure.setAttribute("aria-label", "Su Perisi Lira'yı çağır");
  kure.title = "Su Perisi Lira'yı çağır";
  kure.innerHTML = '<img src="img/peri-yuva-oturan.png" alt=""><span>Lira</span>';
  document.body.appendChild(kure);

  const govde = kap.querySelector("#periGovde");
  const balon = kap.querySelector("#periBalon");
  const balonMetin = kap.querySelector("#periBalonMetin");
  const panel = kap.querySelector("#periPanel");
  const cevap = kap.querySelector("#periCevap");
  const sorForm = kap.querySelector("#periSorForm");
  const sorInput = kap.querySelector("#periSorInput");
  const eslikBtn = kap.querySelector("#periEslikBtn");
  const gizleBtn = kap.querySelector("#periGizleBtn");
  const araBtn = kap.querySelector("#periAraBtn");

  let panelAcik = false;
  let turda = false;
  let balonZaman = null;
  let uyanikZaman = null;

  function pariltiSac(px, py) {
    if (azHareket || ayar.gizli) return;
    const r = govde.getBoundingClientRect();
    const cx = px !== undefined ? px : (r.left + r.width * 0.5);
    const cy = py !== undefined ? py : (r.top + r.height * 0.45);
    for (let i = 0; i < 6; i++) {
      const p = document.createElement("span");
      p.className = "peri-parilti";
      p.style.left = (cx + (Math.random() - 0.5) * 60) + "px";
      p.style.top = (cy + (Math.random() - 0.5) * 44) + "px";
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 900);
    }
  }

  /* ---------- Doğal Rehber Uçuşu (Site Turu & Scroll Eşliği) ---------- */
  function ucusKonumuAyarla(hedefX, hedefY) {
    const w = window.innerWidth, h = window.innerHeight;
    const x = Math.min(w - 118, Math.max(16, hedefX));
    const y = Math.min(h - 124, Math.max(84, hedefY));
    kap.classList.remove("peri-yuva-mod");
    kap.classList.add("peri-ucuyor", "peri-disarda");
    kap.classList.toggle("solda", x < w / 2);
    kap.classList.toggle("ustte", y < 290);
    kap.style.left = x + "px";
    kap.style.top = y + "px";
    kap.style.right = "auto";
    kap.style.bottom = "auto";
    yuvaSabit.hidden = ayar.gizli;
    pariltiSac(x + 48, y + 48);
  }

  IV.liraHedefeUc = function (el, mesaj) {
    if (!el || ayar.gizli) return;
    turda = true;
    const r = el.getBoundingClientRect();
    const w = window.innerWidth;
    // Bölümün sağ kenarında yer varsa sağa, yoksa sol kenarına nazikçe kon
    const sagBosluk = w - r.right;
    const hedefX = sagBosluk >= 120 ? (r.right + 14) : (r.left >= 120 ? (r.left - 112) : (w - 122));
    const hedefY = Math.min(window.innerHeight - 160, Math.max(96, r.top + Math.min(80, r.height * 0.25)));
    ucusKonumuAyarla(hedefX, hedefY);
    if (mesaj) balonGoster(mesaj, 5000, false);
  };

  IV.liraYuvayaDon = function () {
    turda = false;
    if (ayar.eslik && !ayar.gizli) {
      eslikKonumGuncelle();
      return;
    }
    kap.classList.remove("peri-ucuyor", "peri-disarda", "solda", "ustte");
    kap.classList.add("peri-yuva-mod");
    kap.style.left = "";
    kap.style.top = "";
    kap.style.right = "";
    kap.style.bottom = "";
    yuvaSabit.hidden = true;
  };

  /* Sayfada kaydırırken aktif bölümün yanına nazikçe eşlik etme */
  let scrollBekle = null;
  function eslikKonumGuncelle() {
    if (!ayar.eslik || ayar.gizli || turda || panelAcik) return;
    const bolumler = [...document.querySelectorAll("main > section, main > .bento-vitrin, main > .topluluk-izgara")];
    const orta = window.innerHeight * 0.42;
    let enYakin = null, enAz = Infinity;
    bolumler.forEach(b => {
      const r = b.getBoundingClientRect();
      const d = Math.abs((r.top + Math.min(r.height, 360) * 0.4) - orta);
      if (d < enAz) { enAz = d; enYakin = r; }
    });
    const w = window.innerWidth;
    const hedefX = w >= 1260 && enYakin ? Math.min(w - 116, enYakin.right + 16) : (w - 116);
    const hedefY = enYakin
      ? Math.min(window.innerHeight - 165, Math.max(96, enYakin.top + 36))
      : (window.innerHeight - 185);
    ucusKonumuAyarla(hedefX, hedefY);
  }

  window.addEventListener("scroll", () => {
    if (!ayar.eslik || ayar.gizli || turda || panelAcik) return;
    clearTimeout(scrollBekle);
    scrollBekle = setTimeout(eslikKonumGuncelle, 160);
  }, { passive: true });

  window.addEventListener("resize", () => {
    if (ayar.eslik && !ayar.gizli && !turda) eslikKonumGuncelle();
  });

  function uyanikYap(sureMs) {
    kap.classList.add("peri-disarda");
    clearTimeout(uyanikZaman);
    if (sureMs && !panelAcik && !turda && !ayar.eslik) {
      uyanikZaman = setTimeout(() => {
        if (!panelAcik && !turda && !ayar.eslik) kap.classList.remove("peri-disarda");
      }, sureMs);
    }
  }

  function balonGoster(metin, sure = 6000, ciksinMi = false) {
    if (ayar.gizli || panelAcik) return;
    balonMetin.textContent = metin;
    balon.hidden = false;
    if (ciksinMi) { uyanikYap(sure); pariltiSac(); }
    clearTimeout(balonZaman);
    balonZaman = setTimeout(() => { balon.hidden = true; }, sure);
  }

  /* ---------- Akıllı "Lira'ya Sor" Yanıtlayıcı ---------- */
  function akilliCevapla(hamSoru) {
    const q = IV.kucuk(hamSoru).trim();
    if (!q) return;
    if (IV.ses) IV.ses("tik");

    if (/(xp|evrim|seviye|ejder|balık|yumurta|ne kadar|kaldı)/.test(q)) { soruCevapla("evrim"); return; }
    if (/(görev|gorev|seri|günlük|gunluk)/.test(q)) { soruCevapla("gorev"); return; }
    if (/(ekle|yayın|yayin|demo|geliştirici|gelistirici|jam|proje)/.test(q)) {
      cevap.innerHTML = 'Kendi bağımsız oyununu <a href="gelistirici.html"><b>Geliştirici Paneli</b></a> üzerinden yayınlayabilirsin (+8 XP ve Yapımcı başarımı). Ardından oyununu aylık <b>Derin Su Jam</b>\'e de aday gösterebilirsin!';
      return;
    }
    if (/(sohbet|oda|ekip|ilan|arkadaş|arkadas|konuş|konus)/.test(q)) {
      cevap.innerHTML = '10 farklı odalı sohbet salonu ve ekip ilanları <a href="ag.html"><b>Geliştirici Ağı</b></a> sayfasında seni bekliyor. İstersen <a href="topluluk.html"><b>Topluluk</b></a> akışında da paylaşım yapabilirsin.';
      return;
    }
    if (/(yedek|json|profil|raf|unvan|kart|png)/.test(q)) {
      cevap.innerHTML = 'Oyun rafın, özel profil unvanın, PNG özet kartın ve JSON yedekleme araçların <a href="profil.html"><b>Profilim</b></a> sayfasında.';
      return;
    }

    const turEsles = {
      korku: "korku", gerilim: "korku", rpg: "rpg", hikaye: "rpg", "hikâye": "rpg",
      platform: "platform", bulmaca: "bulmaca", gizem: "bulmaca", strateji: "strateji", kart: "strateji",
      "hayatta": "hayatta-kalma"
    };
    const atmEsles = { rahat: "rahat", cozy: "rahat", sakin: "rahat", piksel: "piksel", retro: "piksel", karanlık: "psikolojik", psikolojik: "psikolojik" };

    for (const [anahtar, turKod] of Object.entries(turEsles)) {
      if (q.includes(anahtar)) {
        const eslesen = IV.oyunlariGetir().filter(o => o.tur === turKod);
        cevap.innerHTML = eslesen.length
          ? '<b>' + IV.temiz(IV.turler[turKod]) + '</b> türünde önerilerim:<br>' +
            eslesen.slice(0, 3).map(o => '• <a href="oyun.html?id=' + encodeURIComponent(o.id) + '"><b>' + IV.temiz(o.ad) + '</b></a>').join("<br>") +
            '<br><a href="oyuncu.html?tur=' + turKod + '">Tümünü gör →</a>'
          : 'Bu türde oyun görmek için <a href="oyuncu.html?tur=' + turKod + '">Keşfet sayfasına git →</a>';
        return;
      }
    }
    for (const [anahtar, atmKod] of Object.entries(atmEsles)) {
      if (q.includes(anahtar)) {
        const eslesen = IV.oyunlariGetir().filter(o => o.atmosfer === atmKod);
        cevap.innerHTML = eslesen.length
          ? '<b>' + IV.temiz(IV.atmosferler[atmKod]) + '</b> atmosferinde önerilerim:<br>' +
            eslesen.slice(0, 3).map(o => '• <a href="oyun.html?id=' + encodeURIComponent(o.id) + '"><b>' + IV.temiz(o.ad) + '</b></a>').join("<br>")
          : '<a href="oyuncu.html?atmosfer=' + atmKod + '">Bu atmosferdeki oyunları aç →</a>';
        return;
      }
    }
    if (/(öner|oner|oyna|tavsiye)/.test(q)) { soruCevapla("oner"); return; }

    const oyunlar = IV.oyunlariGetir().filter(o => IV.kucuk(o.ad + " " + o.studyo + " " + (o.anahtar || []).join(" ")).includes(q));
    if (oyunlar.length) {
      cevap.innerHTML = 'Aramana uyan oyunlar:<br>' +
        oyunlar.slice(0, 3).map(o => '• <a href="oyun.html?id=' + encodeURIComponent(o.id) + '"><b>' + IV.temiz(o.ad) + '</b></a> (' + IV.temiz(o.studyo) + ')').join("<br>");
      return;
    }

    cevap.innerHTML = 'Şunlardan birini yazabilirsin: <b>"kaç XP kaldı"</b>, <b>"korku öner"</b>, <b>"cozy"</b>, <b>"oyun nasıl eklerim"</b> veya <b>"sohbet odaları"</b>.';
  }

  function soruCevapla(tur) {
    const kul = IV.oturum();
    if (tur === "evrim") {
      if (!kul || !IV.hesapBul(kul)) {
        cevap.innerHTML = 'Şu an misafirsin. <a href="uye.html">Üye ol veya giriş yap</a>; <b>Balık</b> olarak başlayıp 7 form boyunca <b>Evren Bekçisi</b>ne dönüşebilirsin!';
        return;
      }
      const o = IV.seviyeOzet(IV.xpToplam(kul), kul);
      if (!o.sonraki) {
        cevap.innerHTML = "Zirvedesin! <b>" + IV.temiz(o.sv.ad) + "</b> formunda " + o.puan + " XP ile evrenin koruyucususun.";
      } else if (o.kilitliSart) {
        cevap.innerHTML = "<b>" + IV.temiz(o.sonraki.ad) + "</b> için XP'n doldu! Evrimi açmak için tek şart kaldı: <b>" + IV.temiz(o.sartMetin) + "</b>.";
      } else {
        cevap.innerHTML = "Şu an <b>Sv. " + o.seviyeNo + " · " + IV.temiz(o.sv.ad) + " " + o.kademeRoma + "</b> (" + o.puan + " XP) formundasın.<br>" +
          "Sonraki form <b>" + IV.temiz(o.sonraki.ad) + "</b> için <b>" + o.kalan + " XP</b> gerekiyor." +
          (o.sartMetin ? "<br>Evrim şartı: <b>" + IV.temiz(o.sartMetin) + "</b>" : "");
      }
      return;
    }

    if (tur === "oner") {
      const oyunlar = IV.oyunlariGetir();
      if (!oyunlar.length) {
        cevap.innerHTML = 'Vitrinde henüz oyun yok. <a href="gelistirici.html">Geliştirici Paneli</a> üzerinden oyun ekleyebilirsin!';
        return;
      }
      const secim = { atmosfer: "", platform: "", asama: "" };
      function adimCiz(adim) {
        if (adim === 1) {
          cevap.innerHTML = '<b>1/3 · Bu akşam nasıl bir atmosfer istersin?</b><div class="peri-sihirbaz">' +
            '<button type="button" data-s="psikolojik">Karanlık / Gerilim</button>' +
            '<button type="button" data-s="rahat">Sakin / Cozy</button>' +
            '<button type="button" data-s="piksel">Retro / Piksel</button>' +
            '<button type="button" data-s="hepsi">Fark etmez</button></div>';
        } else if (adim === 2) {
          cevap.innerHTML = '<b>2/3 · Hangi platformda oynayacaksın?</b><div class="peri-sihirbaz">' +
            '<button type="button" data-s="pc">PC</button>' +
            '<button type="button" data-s="mobil">Mobil</button>' +
            '<button type="button" data-s="konsol">Konsol</button>' +
            '<button type="button" data-s="">Hepsi</button></div>';
        } else if (adim === 3) {
          cevap.innerHTML = '<b>3/3 · Hangi aşamadaki oyunlar?</b><div class="peri-sihirbaz">' +
            '<button type="button" data-s="demo">Oynanabilir Demo</button>' +
            '<button type="button" data-s="tam">Tam Sürüm</button>' +
            '<button type="button" data-s="">Fark etmez</button></div>';
        } else {
          const C = IV.genelOrtalama(oyunlar);
          const skorla = o => {
            let s = IV.agirlikliPuan(o, C);
            if (secim.atmosfer && secim.atmosfer !== "hepsi" && o.atmosfer === secim.atmosfer) s += 4;
            if (secim.platform && (o.platformlar || []).includes(secim.platform)) s += 3;
            if (secim.asama && o.asama === secim.asama) s += 3;
            return s;
          };
          const enIyi = oyunlar.slice().sort((a, b) => skorla(b) - skorla(a)).slice(0, 2);
          cevap.innerHTML = "<b>Sana Özel Önerilerim:</b><br>" + enIyi.map(o =>
            '• <a href="oyun.html?id=' + encodeURIComponent(o.id) + '"><b>' + IV.temiz(o.ad) + "</b></a> (" + IV.temiz(IV.turler[o.tur] || o.tur) + ")"
          ).join("<br>");
          return;
        }
        cevap.querySelectorAll("[data-s]").forEach(btn => {
          btn.addEventListener("click", () => {
            if (IV.ses) IV.ses("tik");
            if (adim === 1) secim.atmosfer = btn.dataset.s;
            if (adim === 2) secim.platform = btn.dataset.s;
            if (adim === 3) secim.asama = btn.dataset.s;
            adimCiz(adim + 1);
          });
        });
      }
      adimCiz(1);
      return;
    }

    if (tur === "seviye") {
      cevap.innerHTML =
        "<b>Seviye Sistemi:</b> Her evrim formu <b>I, II, III</b> alt kademelerine ayrılır.<br>" +
        "• <b>Seri Çarpanı:</b> Üst üste girişle 1.25× → 2.0× XP.<br>" +
        "• <b>Kombo Çarpanı:</b> Aynı gün farklı eylemlerle 1.5×'e kadar bonus.<br>" +
        "• <b>Kritik XP:</b> 4 kriteri puanlamak (+3) veya 50+ karakter yorum (+2) ekstra kazandırır.";
      return;
    }

    if (tur === "gorev") {
      if (!kul || !IV.hesapBul(kul)) {
        cevap.innerHTML = 'Günlük görevler +5 XP kazandırır! Görmek için <a href="uye.html">giriş yap</a>.';
        return;
      }
      const g = IV.gunlukGorevler(kul);
      cevap.innerHTML = "<b>Bugünün Görevleri (+5 XP):</b><br>" + g.map(x =>
        (x.tamam ? "✓ " : "○ ") + IV.temiz(x.ad) + " (" + x.say + "/" + x.hedef + ")"
      ).join("<br>");
      return;
    }

    const ipuclari = SAYFA_IPUCLARI[sayfa] || SAYFA_IPUCLARI["index.html"];
    cevap.innerHTML = ipuclari.map(s => "• " + IV.temiz(s)).join("<br>");
  }

  function panelDurum(ac) {
    panelAcik = ac;
    panel.hidden = !ac;
    kap.classList.toggle("panel-acik", ac);
    if (ac) {
      kap.classList.add("peri-disarda");
      balon.hidden = true;
      pariltiSac();
      soruCevapla("evrim");
    } else if (!turda && !ayar.eslik) {
      kap.classList.remove("peri-disarda");
    }
  }

  function gorunumGuncelle() {
    kap.hidden = ayar.gizli;
    kure.hidden = !ayar.gizli;
    eslikBtn.textContent = ayar.eslik ? "Yuvaya Dön" : "Benimle Gez";
    if (ayar.gizli) {
      yuvaSabit.hidden = true;
    } else if (ayar.eslik) {
      eslikKonumGuncelle();
    } else if (!turda) {
      IV.liraYuvayaDon();
    }
  }

  govde.addEventListener("click", () => {
    const acilacak = !panelAcik;
    if (IV.ses) IV.ses("peri");
    if (acilacak && IV.liraKonus) IV.liraKonus("yardim");
    panelDurum(acilacak);
  });

  yuvaSabit.addEventListener("click", () => {
    ayar.eslik = false;
    ayarKaydet();
    turda = false;
    panelDurum(false);
    gorunumGuncelle();
    if (IV.ses) IV.ses("peri");
    balonGoster("Yuvama döndüm!", 3000, false);
  });

  eslikBtn.addEventListener("click", () => {
    ayar.eslik = !ayar.eslik;
    ayarKaydet();
    panelDurum(false);
    gorunumGuncelle();
    if (IV.ses) IV.ses("peri");
    balonGoster(
      ayar.eslik ? "Seninle geziyorum — sayfada ilerledikçe yanında olacağım!" : "Nilüfer yuvama döndüm.",
      3800,
      false
    );
  });

  sorForm.addEventListener("submit", e => {
    e.preventDefault();
    akilliCevapla(sorInput.value);
    sorInput.value = "";
  });

  kap.querySelector(".peri-kapat").addEventListener("click", () => panelDurum(false));
  kap.querySelector(".peri-balon-kapat").addEventListener("click", () => { balon.hidden = true; });
  kap.querySelector(".peri-sorular").addEventListener("click", e => {
    const a = e.target.closest("[data-aksiyon]");
    if (a) {
      panelDurum(false);
      if (a.dataset.aksiyon === "ses" && IV.liraKonus) {
        IV.liraKonus("hosgeldin");
        balonGoster("Oyunun ve oyuncuların dünyasına hoş geldiniz! Ben Lira, IndieVerse evreninde senin yol arkadaşınım.", 9000, true);
        return;
      }
      if (a.dataset.aksiyon === "tur" && IV.turBaslat) IV.turBaslat();
      return;
    }
    const b = e.target.closest("[data-soru]");
    if (b) { if (IV.ses) IV.ses("tik"); soruCevapla(b.dataset.soru); }
  });

  araBtn.addEventListener("click", () => {
    panelDurum(false);
    if (IV.hizliAramaAc) IV.hizliAramaAc();
  });

  gizleBtn.addEventListener("click", () => {
    panelDurum(false);
    ayar.gizli = true;
    ayarKaydet();
    gorunumGuncelle();
  });

  kure.addEventListener("click", () => {
    ayar.gizli = false;
    ayarKaydet();
    gorunumGuncelle();
    balonGoster("Geri döndüm! Yardım için yuvama tıklayabilirsin.", 4500, true);
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && panelAcik) panelDurum(false);
  });

  document.addEventListener("xpDegisti", e => {
    const d = e.detail || {};
    if (d.miktar > 0) {
      const ek = d.carpan > 1 ? " (×" + d.carpan + " çarpan!)" : "";
      balonGoster("Harika! +" + d.miktar + " XP kazandın" + ek, 4800, true);
    }
  });
  document.addEventListener("evrimGecirdi", e => {
    const yeni = e.detail && e.detail.yeni;
    if (yeni) balonGoster("Tebrikler! Artık " + yeni.ad + " formundasın!", 7000, true);
  });

  gorunumGuncelle();
  const ipuclari = SAYFA_IPUCLARI[sayfa] || SAYFA_IPUCLARI["index.html"];
  setTimeout(() => {
    if (!panelAcik && !ayar.gizli) balonGoster(ipuclari[0], 6000, false);
  }, 2200);
})();
