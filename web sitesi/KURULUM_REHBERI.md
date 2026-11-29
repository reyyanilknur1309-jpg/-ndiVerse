# IndieVerse v6 Ultimate — Kurulum ve Çalıştırma Rehberi

IndieVerse iki farklı modda sorunsuz çalışır:

## 1. Hızlı Mod (VS Code Live Server / GitHub Pages)
- Proje klasörünü VS Code'da aç ve `index.html` üzerinde **Live Server** başlat.
- Veriler otomatik olarak tarayıcının `localStorage` alanında saklanır; alt bilgide **"Yerel Depolama Modu"** yazar.

## 2. Gerçek Çok Kullanıcılı Sunucu Modu (Node.js + Express)
Tüm cihazların ve tarayıcıların ortak veritabanını (`veritabani.json`) paylaşması için:
1. Bilgisayarında [Node.js](https://nodejs.org/) kurulu olduğundan emin ol.
2. VS Code terminalini proje klasöründe aç ve şu iki komutu çalıştır:
   ```bash
   npm install
   npm start
   ```
3. Tarayıcıdan `http://localhost:3000` adresini aç.
4. `js/api.js` sunucuyu otomatik algılar, alt bilgide yeşil **"Sunucuya Bağlı (Canlı)"** rozeti çıkar ve tüm oyunlar, puanlar, yorumlar, sohbet mesajları ve XP kayıtları `veritabani.json` dosyasında ortak olarak saklanır.
