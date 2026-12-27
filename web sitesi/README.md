# IndieVerse — Bağımsız Oyun Keşif, Puanlama ve Geliştirici Topluluğu Platformu

**IndieVerse**, bağımsız (indie) oyunları keşfetmek, 4 kriterli puanlama sistemiyle değerlendirmek, yerli geliştiricileri desteklemek ve geliştirici-oyuncu topluluğunu tek bir merkezde buluşturmak için geliştirilmiş hibrit bir web platformudur.

- **Ders:** BLM2537 — Ağ Tabanlı Programlamaya Giriş (2026–2027 Güz Yarıyılı)
- **Geliştirici:** Reyyan İlknur Atalay (`25290610`)
- **GitHub:** [github.com/reyyanilknur1309-jpg](https://github.com/reyyanilknur1309-jpg)
- **Mimari:** Saf HTML5, CSS3, Vanilla JavaScript (harici UI/JS kütüphanesi yok) + Node.js & Express (`server.js`) + PWA (`sw.js`, `manifest.json`)

---

## Öne Çıkan Özellikler (v20)

- **614 Gerçek Oyunluk Dev Katalog ve Yerli Yapım Filtresi (`js/katalog.js`, `oyuncu.html`):** 614 benzersiz gerçek bağımsız oyun, **27 Yerli / Türk Yapımı** oyun etiketi (`Yerli Yapım` rozeti), tür/etiket/arama filtreleri, istek listesi ve koleksiyon yönetimi.
- **HTML5 Canvas 2D Mini Oyun — "Balıktan Ejderhaya Yüzüş" (`js/mini-oyun.js`, `index.html`):** Klavye, fare ve dokunmatik destekli, `requestAnimationFrame` tabanlı 2D mini oyun. Puan topladıkça **Balık → Işık Yumurtası → Yavru Ejderha → Ejderha → Kadim Ejder** evriminden geçer, yerel rekoru kaydeder ve 50 / 150 / 300 puan eşiklerinde platform XP'si kazandırır.
- **3 Soruluk Akıllı Oyun Bulucu Sihirbazı (`oyuncu.html`, `js/oyuncu.js`):** Ruh hali, oyun süresi ve stil tercihine göre 614 oyunu anlık puanlayıp `% Uyum` skoru ve eşleşme nedeni ile en uygun 3 oyunu önerir.
- **Profilde Canlı Canvas 2D İstatistik Grafikleri (`profil.html`, `js/profil.js`):** Kullanıcının gerçek etkileşimlerinden (sıfır sahte veri) otomatik çizilen **Tür Dağılımı** halka grafiği, **4 Kriter Puan Ortalaması** çubuk grafiği ve özet KPI kartları.
- **Geliştirici Sürüm Notları (Changelog) & İlerleme Çubuğu (`gelistirici.html`, `js/gelistirici.js`, `js/oyun.js`):** Proje eklerken tamamlanma yüzdesi (`%`), ilk sürüm notu ve yerli proje işaretlemesi; proje kartları üzerinden satır içi `+ Sürüm Notu & % Güncelle` aracı ve `oyun.html` detay sayfasında zaman çizelgesi görünümü.
- **Erişilebilirlik & Görünüm Anahtarı (`js/efekt.js`, `js/peri.js`, `css/stil.css`):** Üst menüde ve profil sayfasında kalıcı olarak saklanan **Hareketi Azalt** (arka plan yıldız alanı, tilt, dalga ve rehber animasyonlarını duraklatır) ve **Yüksek Kontrast** modları.
- **Instagram Tarzı İletişim & Geliştirici Ağı Sayfası (`ag.html`, `js/ag.js`):** Profil başlığı, öne çıkan iletişim kanalları, gönderi ızgarası görünümlü iletişim kartları ve DM sekmesi.
- **Hibrit Veri Altyapısı & PWA (`js/api.js`, `server.js`, `sw.js`, `manifest.json`):** Sunucu kapalıyken `localStorage` ile kesintisiz çalışır; Node.js sunucusu açıldığında otomatik bağlanarak tüm verileri `veritabani.json` üzerinde ortak depolar.

---

## Proje Dosya Yapısı

```text
IndieVerse/
├── index.html            # Ana sayfa, vitrin ve Canvas 2D mini oyun
├── oyuncu.html           # 614 oyunluk katalog, Yerli Yapım filtresi ve 3 soruluk sihirbaz
├── oyun.html             # Oyun detay, 4 kriterli puanlama, yorumlar ve sürüm zaman çizelgesi
├── gelistirici.html      # Geliştirici proje ekleme, % ilerleme ve sürüm notu yönetimi
├── ag.html               # İletişim ve geliştirici ağı (Instagram tarzı arayüz)
├── topluluk.html         # Topluluk sohbeti, panolar ve etkileşim alanı
├── uye.html              # Üyelik girişi / kayıt ekranı
├── profil.html           # Kullanıcı profili, seviye/XP ve canlı Canvas 2D grafikler
├── css/
│   └── stil.css          # Tema, cam efektleri, responsive düzen ve yüksek kontrast stilleri
├── js/
│   ├── katalog.js        # 614 gerçek oyunluk veri kataloğu (27 yerli yapım dahil)
│   ├── ortak.js          # Ortak veri katmanı, kart bileşenleri, XP ve seviye sistemi
│   ├── api.js            # Hibrit localStorage / Node.js REST API istemcisi
│   ├── ikon.js           # Saf satır içi SVG ikon kütüphanesi
│   ├── efekt.js          # Yıldız alanı, kart efektleri ve erişilebilirlik yöneticisi
│   ├── peri.js           # Etkileşimli rehber karakter (Lira)
│   ├── mini-oyun.js      # HTML5 Canvas 2D mini oyun motoru
│   ├── ana.js            # Ana sayfa vitrin ve özet mantığı
│   ├── oyuncu.js         # Katalog filtreleme, arama ve 3 soruluk oyun bulucu sihirbazı
│   ├── oyun.js           # Oyun detay, puanlama, yorumlar ve changelog zaman çizelgesi
│   ├── gelistirici.js    # Proje ekleme ve sürüm notu/yüzde güncelleme akışı
│   ├── ag.js             # İletişim ve ağ sayfası sekme/form yönetimi
│   ├── topluluk.js       # Topluluk mesajları ve etkileşimler
│   ├── uye.js            # Hesap oturumu ve kayıt doğrulamaları
│   ├── profil.js         # Profil özeti ve Retina Canvas 2D istatistik grafikleri
│   └── pro.js            # Yardımcı arayüz ve bildirim bileşenleri
├── img/                  # Özgün Canva illüstrasyonları, seviye ikonları ve çıkartmalar
├── audio/                # Ses varlıkları
├── server.js             # Node.js + Express sunucusu ve JSON veritabanı uç noktaları
├── package.json          # Proje meta verileri ve Express bağımlılığı
├── manifest.json         # PWA uygulama bildirimi
├── sw.js                 # Service Worker (indieverse-v200 önbellek yönetimi)
└── KURULUM_REHBERI.md    # Kısa kurulum özeti
```

---

## Kurulum ve Çalıştırma

### 1. Hızlı Mod (VS Code Live Server veya GitHub Pages)
1. Proje klasörünü VS Code içinde açın.
2. `index.html` dosyasına sağ tıklayıp **Open with Live Server** seçeneğini çalıştırın.
3. Uygulama otomatik olarak tarayıcıdaki `localStorage` üzerinden **Yerel Depolama Modu** ile çalışır.

### 2. Çok Kullanıcılı Sunucu Modu (Node.js + Express)
Tüm tarayıcı ve cihazların aynı `veritabani.json` dosyasını paylaşması için:

```bash
npm install
npm start
```

Sunucu başladıktan sonra tarayıcıdan `http://localhost:3000` adresini açın. `js/api.js` sunucuyu otomatik algılar ve canlı moda geçer.

> **Not:** Güncelleme sonrası tarayıcı önbelleğini temizlemek için **Ctrl + Shift + R** (macOS'ta **Cmd + Shift + R**) tuş birleşimini kullanın.

---

## Sürüm Geçmişi (Özet)

- **v25:** Büyütülmüş parlayan logo + alt marka başlığı ve göksel motifli `Cinzel` üst panel, gelişmiş **Profilim** vitrini ve **Profili Düzenle** (fotoğraf yükleme / suluboya avatar seçici, bio, durum, kapak rengi, sosyal linkler), 3 raflı **Oyun Kütüphanesi** (*Oynuyorum / Bitirdim / Oynayacağım*), başkalarının profilini görüntüleme (Public Profile), **Takip Et** sistemi, üst panelde **Bildirim Çanı** ve **Son Aktivitelerim** zaman çizelgesi (`?v=250` / `indieverse-v250`).
- **v23:** Birleşik tek satır üst panel (çift arama ikonu kaldırıldı, sağ kapsülde `Ara · DM · Ses · Ambiyans · Erişilebilirlik · Profil/Üye Ol`), her sayfadan açılan Instagram tarzı hızlı DM çekmecesi, **639 oyunluk** genişletilmiş katalog + tüm oyunlara otomatik **Steam Mağaza** bağlantısı, tür renkli kart şeritleri ve Önizle/VS alan adı düzeltmesi (`?v=230` / `indieverse-v230`).
- **v22:** Sadeleştirilmiş tek satır yapışkan cam üst menü (gereksiz üst `İletişim` linki kaldırıldı), `Ctrl+K` küresel arama modalı, Günün Bağımsız Oyunu vitrini, Hızlı Önizleme & 2 oyunluk VS karşılaştırma paneli, ızgara/liste görünüm seçici, Kristal Görevler, indirilebilir PNG Oyuncu Kartı, mobil alt gezinme barı, yukarı çık butonu ve 5 yeni mavi suluboya atmosfer görseli (`?v=220` / `indieverse-v220`).
- **v20:** 614 oyunluk katalog (27 Yerli Yapım), Canvas 2D mini oyun, 3 soruluk oyun bulucu sihirbazı, profilde Canvas 2D istatistik grafikleri, geliştirici sürüm notları/ilerleme çubuğu, Hareketi Azalt & Yüksek Kontrast erişilebilirlik modları, `?v=200` / `indieverse-v200` önbellek güncellemesi.
- **v19:** Instagram tarzı `ag.html` iletişim sayfası uyarlaması ve arayüz iyileştirmeleri.
