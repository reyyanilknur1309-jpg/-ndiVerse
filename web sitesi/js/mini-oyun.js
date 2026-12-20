/* ================= IndieVerse v20 - HTML5 Canvas 2D Mini Oyun =================
   "Balıktan Ejderhaya Yüzüş"
   Saf Canvas 2D + requestAnimationFrame + klavye/fare/dokunmatik kontrol.
   Rekor localStorage'da saklanır, eşiklerde gerçek XP kazandırır.
============================================================================== */
(function () {
  const alan = document.getElementById("miniOyunKutu");
  if (!alan) return;

  const REKOR_KEY = "indieverse_mini_rekor";
  const FORMLAR = [
    { esik: 0,   ad: "Balık",         renk: "#4cc9ff", glow: "rgba(76,201,255,0.55)" },
    { esik: 50,  ad: "Işık Yumurtası", renk: "#78e0ff", glow: "rgba(120,224,255,0.6)" },
    { esik: 120, ad: "Yavru Ejderha", renk: "#9b87ff", glow: "rgba(155,135,255,0.65)" },
    { esik: 220, ad: "Ejderha",       renk: "#ff9b54", glow: "rgba(255,155,84,0.7)" },
    { esik: 350, ad: "Kadim Ejder",   renk: "#ffd36b", glow: "rgba(255,211,107,0.78)" }
  ];

  function rekorOku() {
    try { return Number(localStorage.getItem(REKOR_KEY) || 0) || 0; } catch { return 0; }
  }
  function rekorYaz(v) {
    try { localStorage.setItem(REKOR_KEY, String(v)); } catch {}
  }
  function formBul(skor) {
    let f = FORMLAR[0];
    for (let i = 0; i < FORMLAR.length; i++) {
      if (skor >= FORMLAR[i].esik) f = FORMLAR[i];
    }
    return f;
  }

  alan.innerHTML =
    '<div class="mini-hud">' +
      '<div class="mini-stat"><span>Skor</span><b id="miniSkor">0</b></div>' +
      '<div class="mini-stat"><span>Rekor</span><b id="miniRekor">' + rekorOku() + '</b></div>' +
      '<div class="mini-stat"><span>Anlık Form</span><b id="miniForm" style="color:#4cc9ff;">Balık</b></div>' +
      '<div class="mini-hud-aksiyon">' +
        '<button type="button" id="miniBaslatBtn">Başlat</button>' +
        '<button type="button" id="miniDuraklatBtn" class="ikincil" disabled>Duraklat</button>' +
      '</div>' +
    '</div>' +
    '<div class="mini-canvas-kap">' +
      '<canvas id="miniOyunCanvas" width="840" height="360" aria-label="Balıktan Ejderhaya Yüzüş mini oyunu"></canvas>' +
      '<div class="mini-kaplama" id="miniKaplama">' +
        '<b id="miniBaslik">Balıktan Ejderhaya Yüzüş</b>' +
        '<p id="miniAlt">Boşluk / Yukarı Ok veya tıkla-dokun ile yüz. İncileri topla (+10), mercan geçitlerinden geç (+5) ve evrim geçir!</p>' +
        '<span class="puan-bilgi">50 · 150 · 300 puan eşiklerinde profilin gerçek XP kazanır.</span>' +
      '</div>' +
    '</div>';

  const canvas = document.getElementById("miniOyunCanvas");
  const ctx = canvas.getContext("2d");
  const skorEl = document.getElementById("miniSkor");
  const rekorEl = document.getElementById("miniRekor");
  const formEl = document.getElementById("miniForm");
  const baslatBtn = document.getElementById("miniBaslatBtn");
  const duraklatBtn = document.getElementById("miniDuraklatBtn");
  const kaplama = document.getElementById("miniKaplama");
  const baslikEl = document.getElementById("miniBaslik");
  const altEl = document.getElementById("miniAlt");

  const W = canvas.width;
  const H = canvas.height;
  let durum = "bekle"; // bekle | oyna | duraklat | bitti
  let skor = 0;
  let rekor = rekorOku();
  let oncekiForm = FORMLAR[0].ad;
  let kare = 0;
  let sonZaman = 0;
  let rafId = 0;

  const oyuncu = { x: 150, y: H / 2, vy: 0, r: 16 };
  let engeller = [];
  let inciler = [];
  let parcaciklar = [];
  let baloncuklar = Array.from({ length: 28 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 1.5 + Math.random() * 3.5,
    s: 0.4 + Math.random() * 0.9
  }));

  function xpOdulKontrol(yeniSkor) {
    if (typeof IV === "undefined" || !IV.xpKazan) return;
    if (yeniSkor >= 50) IV.xpKazan("gorev", "mini_oyun_50");
    if (yeniSkor >= 150) IV.xpKazan("gorev", "mini_oyun_150");
    if (yeniSkor >= 300) IV.xpKazan("gorev", "mini_oyun_300");
  }

  function patlama(x, y, renk, adet) {
    const az = document.body.classList.contains("az-hareket");
    const n = az ? Math.min(6, adet) : adet;
    for (let i = 0; i < n; i++) {
      const aci = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      const hiz = 1.5 + Math.random() * 4.2;
      parcaciklar.push({
        x, y,
        vx: Math.cos(aci) * hiz,
        vy: Math.sin(aci) * hiz,
        r: 2 + Math.random() * 3,
        omur: 28 + Math.random() * 18,
        maxOmur: 46,
        renk
      });
    }
  }

  function sifirla() {
    skor = 0;
    oncekiForm = FORMLAR[0].ad;
    kare = 0;
    oyuncu.y = H / 2;
    oyuncu.vy = 0;
    engeller = [];
    inciler = [];
    parcaciklar = [];
    skorEl.textContent = "0";
    formEl.textContent = FORMLAR[0].ad;
    formEl.style.color = FORMLAR[0].renk;
  }

  function ziplama() {
    if (durum === "bekle" || durum === "bitti") {
      oyunuBaslat();
      return;
    }
    if (durum !== "oyna") return;
    oyuncu.vy = -5.6;
    const f = formBul(skor);
    patlama(oyuncu.x - 14, oyuncu.y + 4, f.renk, 4);
  }

  function engelUret() {
    const zorluk = Math.min(1, skor / 400);
    const bosluk = 132 - zorluk * 28;
    const minY = 55;
    const maxY = H - 55 - bosluk;
    const ustH = minY + Math.random() * (maxY - minY);
    engeller.push({
      x: W + 40,
      w: 44,
      ustH,
      bosluk,
      gecti: false
    });
    if (Math.random() < 0.85) {
      inciler.push({
        x: W + 62 + (Math.random() * 80 - 20),
        y: ustH + bosluk * (0.25 + Math.random() * 0.5),
        r: 9,
        alindi: false,
        faz: Math.random() * Math.PI * 2
      });
    }
  }

  function bitir() {
    durum = "bitti";
    duraklatBtn.disabled = true;
    baslatBtn.textContent = "Tekrar Oyna";
    if (skor > rekor) {
      rekor = skor;
      rekorYaz(rekor);
      rekorEl.textContent = String(rekor);
      if (typeof IV !== "undefined" && IV.bildir) {
        IV.bildir("<b>Yeni Mini Oyun Rekoru!</b><span>" + rekor + " puanla " + formBul(rekor).ad + " formuna ulaştın.</span>", "xp");
      }
    }
    xpOdulKontrol(skor);
    const f = formBul(skor);
    baslikEl.textContent = "Yolculuk Tamamlandı · " + skor + " Puan";
    altEl.textContent = "Ulaştığın form: " + f.ad + " · Rekorun: " + rekor + " puan. Tekrar yüzmek için tıkla veya Boşluk'a bas.";
    kaplama.hidden = false;
  }

  function guncelle(dt) {
    const az = document.body.classList.contains("az-hareket");
    const hizCarpan = (az ? 0.82 : 1) * dt;
    const hiz = (3.4 + Math.min(2.4, skor / 180)) * hizCarpan;

    kare++;
    oyuncu.vy += 0.25 * hizCarpan;
    oyuncu.vy = Math.max(-7, Math.min(7.5, oyuncu.vy));
    oyuncu.y += oyuncu.vy * hizCarpan;

    if (oyuncu.y - oyuncu.r < 6 || oyuncu.y + oyuncu.r > H - 6) {
      patlama(oyuncu.x, oyuncu.y, "#ff6b8b", 18);
      bitir();
      return;
    }

    const aralik = Math.max(76, Math.round(115 - skor / 12));
    if (kare % aralik === 0) engelUret();

    for (let i = engeller.length - 1; i >= 0; i--) {
      const e = engeller[i];
      e.x -= hiz;
      if (!e.gecti && e.x + e.w < oyuncu.x) {
        e.gecti = true;
        skor += 5;
        skorGuncelle();
      }
      const carptiX = oyuncu.x + oyuncu.r - 3 > e.x && oyuncu.x - oyuncu.r + 3 < e.x + e.w;
      const carptiY = oyuncu.y - oyuncu.r + 3 < e.ustH || oyuncu.y + oyuncu.r - 3 > e.ustH + e.bosluk;
      if (carptiX && carptiY) {
        patlama(oyuncu.x, oyuncu.y, "#ff6b8b", 20);
        bitir();
        return;
      }
      if (e.x + e.w < -20) engeller.splice(i, 1);
    }

    for (let i = inciler.length - 1; i >= 0; i--) {
      const p = inciler[i];
      p.x -= hiz;
      p.faz += 0.08 * hizCarpan;
      const dx = oyuncu.x - p.x;
      const dy = oyuncu.y - (p.y + Math.sin(p.faz) * 5);
      if (!p.alindi && Math.hypot(dx, dy) < oyuncu.r + p.r + 3) {
        p.alindi = true;
        skor += 10;
        patlama(p.x, p.y, "#ffd36b", 12);
        if (typeof IV !== "undefined" && IV.ses) IV.ses("tik");
        skorGuncelle();
        inciler.splice(i, 1);
        continue;
      }
      if (p.x < -20) inciler.splice(i, 1);
    }

    for (let i = parcaciklar.length - 1; i >= 0; i--) {
      const pr = parcaciklar[i];
      pr.x += pr.vx * hizCarpan;
      pr.y += pr.vy * hizCarpan;
      pr.omur -= hizCarpan;
      if (pr.omur <= 0) parcaciklar.splice(i, 1);
    }

    baloncuklar.forEach(b => {
      b.x -= b.s * hizCarpan;
      b.y -= 0.25 * b.s * hizCarpan;
      if (b.x < -10) { b.x = W + 10; b.y = Math.random() * H; }
      if (b.y < -10) { b.y = H + 10; }
    });
  }

  function skorGuncelle() {
    skorEl.textContent = String(skor);
    const f = formBul(skor);
    if (f.ad !== oncekiForm) {
      oncekiForm = f.ad;
      formEl.textContent = f.ad;
      formEl.style.color = f.renk;
      patlama(oyuncu.x, oyuncu.y, f.renk, 22);
      if (typeof IV !== "undefined" && IV.ses) IV.ses("basari");
    }
    xpOdulKontrol(skor);
  }

  function canliCiz() {
    const f = formBul(skor);
    ctx.save();
    ctx.translate(oyuncu.x, oyuncu.y);
    ctx.rotate(Math.max(-0.45, Math.min(0.45, oyuncu.vy * 0.065)));
    ctx.shadowColor = f.glow;
    ctx.shadowBlur = 18;

    if (skor < 50) {
      // Balık formu
      ctx.fillStyle = f.renk;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(-27, -10);
      ctx.lineTo(-24, 0);
      ctx.lineTo(-27, 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#050b24";
      ctx.beginPath();
      ctx.arc(8, -3, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (skor < 120) {
      // Işık Yumurtası formu
      ctx.fillStyle = f.renk;
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-5, -8);
      ctx.lineTo(2, -1);
      ctx.lineTo(-3, 7);
      ctx.stroke();
    } else {
      // Ejderha formları (Yavru / Ejderha / Kadim Ejder)
      const kanatAcisi = Math.sin(kare * 0.25) * 9;
      ctx.fillStyle = f.renk;
      // Kanat
      ctx.beginPath();
      ctx.moveTo(-4, -2);
      ctx.lineTo(-18, -22 + kanatAcisi);
      ctx.lineTo(6, -12 + kanatAcisi * 0.5);
      ctx.closePath();
      ctx.fill();
      // Gövde ve kuyruk
      ctx.beginPath();
      ctx.ellipse(0, 0, 21, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(-34, -6);
      ctx.lineTo(-30, 5);
      ctx.closePath();
      ctx.fill();
      // Boynuz ve göz
      ctx.strokeStyle = "#fff5d6";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(8, -8);
      ctx.lineTo(2, -17);
      ctx.stroke();
      ctx.fillStyle = "#050b24";
      ctx.beginPath();
      ctx.arc(11, -2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function ciz() {
    // Derin okyanus -> uzay arka planı
    const derinlik = Math.min(1, skor / 350);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, derinlik > 0.5 ? "#090826" : "#041433");
    bg.addColorStop(1, derinlik > 0.5 ? "#1b1046" : "#0a2757");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Arka plan baloncukları / yıldızları
    baloncuklar.forEach(b => {
      ctx.fillStyle = derinlik > 0.5 ? "rgba(210,230,255,0.35)" : "rgba(120,220,255,0.22)";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Engeller (derin su mercan/sütunları)
    engeller.forEach(e => {
      const grad = ctx.createLinearGradient(e.x, 0, e.x + e.w, 0);
      grad.addColorStop(0, "#123466");
      grad.addColorStop(0.5, "#1f5596");
      grad.addColorStop(1, "#0e284f");
      ctx.fillStyle = grad;
      ctx.strokeStyle = "rgba(138,224,255,0.45)";
      ctx.lineWidth = 1.5;

      // Üst sütun
      ctx.fillRect(e.x, 0, e.w, e.ustH);
      ctx.strokeRect(e.x, 0, e.w, e.ustH);
      // Alt sütun
      const altY = e.ustH + e.bosluk;
      ctx.fillRect(e.x, altY, e.w, H - altY);
      ctx.strokeRect(e.x, altY, e.w, H - altY);
    });

    // Işık incileri
    inciler.forEach(p => {
      const py = p.y + Math.sin(p.faz) * 5;
      ctx.save();
      ctx.shadowColor = "rgba(255,211,107,0.85)";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#ffe58f";
      ctx.beginPath();
      ctx.arc(p.x, py, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(p.x - 2.5, py - 2.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Parçacıklar
    parcaciklar.forEach(pr => {
      ctx.globalAlpha = Math.max(0, pr.omur / pr.maxOmur);
      ctx.fillStyle = pr.renk;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    canliCiz();
  }

  function dongu(ts) {
    if (durum !== "oyna") return;
    const dt = sonZaman ? Math.min(2.2, (ts - sonZaman) / 16.67) : 1;
    sonZaman = ts;
    guncelle(dt);
    ciz();
    if (durum === "oyna") rafId = requestAnimationFrame(dongu);
  }

  function oyunuBaslat() {
    cancelAnimationFrame(rafId);
    sifirla();
    durum = "oyna";
    sonZaman = 0;
    kaplama.hidden = true;
    baslatBtn.textContent = "Yeniden Başlat";
    duraklatBtn.disabled = false;
    duraklatBtn.textContent = "Duraklat";
    rafId = requestAnimationFrame(dongu);
  }

  baslatBtn.addEventListener("click", oyunuBaslat);
  duraklatBtn.addEventListener("click", () => {
    if (durum === "oyna") {
      durum = "duraklat";
      cancelAnimationFrame(rafId);
      duraklatBtn.textContent = "Devam Et";
    } else if (durum === "duraklat") {
      durum = "oyna";
      sonZaman = 0;
      duraklatBtn.textContent = "Duraklat";
      rafId = requestAnimationFrame(dongu);
    }
  });

  canvas.addEventListener("pointerdown", e => {
    e.preventDefault();
    ziplama();
  });
  kaplama.addEventListener("pointerdown", e => {
    e.preventDefault();
    ziplama();
  });

  document.addEventListener("keydown", e => {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      const t = document.activeElement && document.activeElement.tagName;
      if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
      if (durum === "oyna") {
        e.preventDefault();
        ziplama();
      }
    }
  });

  ciz();
})();
