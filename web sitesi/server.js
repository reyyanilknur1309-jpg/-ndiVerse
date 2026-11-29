/* ================= IndieVerse Sunucu (Node.js + Express) =================
   Kullanım:
     1) Terminalde: npm install
     2) Başlat:     npm start
     3) Tarayıcı:   http://localhost:3000

   Tüm indieverse_* verileri yerel veritabani.json dosyasında kalıcı olarak
   saklanır; aynı ağdaki veya yayındaki tüm kullanıcılar ortak veriyi görür.
=========================================================================== */
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DB_YOL = path.join(__dirname, "veritabani.json");

app.use(express.json({ limit: "8mb" }));
app.use(express.static(__dirname));

function dbOku() {
  try {
    if (!fs.existsSync(DB_YOL)) return {};
    return JSON.parse(fs.readFileSync(DB_YOL, "utf8") || "{}");
  } catch (e) {
    return {};
  }
}

function dbYaz(veri) {
  fs.writeFileSync(DB_YOL, JSON.stringify(veri, null, 2), "utf8");
}

/* Sunucu sağlık kontrolü */
app.get("/api/durum", (req, res) => {
  res.json({ ok: true, uygulama: "IndieVerse", surum: "6.0.0", zaman: Date.now() });
});

/* Tüm ortak verileri getir (oturum hariç) */
app.get("/api/veri", (req, res) => {
  res.json({ ok: true, veriler: dbOku() });
});

/* Tek bir anahtarı güncelle (örn: indieverse_oyunlar, indieverse_gonderiler) */
app.post("/api/veri/:anahtar", (req, res) => {
  const anahtar = String(req.params.anahtar || "");
  if (!anahtar.startsWith("indieverse_") || anahtar === "indieverse_oturum") {
    return res.status(400).json({ ok: false, hata: "Geçersiz anahtar" });
  }
  const db = dbOku();
  db[anahtar] = req.body ? req.body.deger : null;
  dbYaz(db);
  res.json({ ok: true, anahtar });
});

app.listen(PORT, () => {
  console.log("IndieVerse sunucusu çalışıyor: http://localhost:" + PORT);
});
