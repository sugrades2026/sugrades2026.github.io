# su.grades (`sugrades2026.github.io`)

Sabancı Üniversitesi öğrencileri için bağımsız, tamamen tarayıcı içi çalışan not, GPA, mezuniyet ortalaması, akademik planlama ve final sınav programı aracı.

## Özellikler
- **Ders Notu Hesaplayıcı (`#/course`):** Sabancı ortak ve bölüm ders şablonları, özel ders oluşturma, yerel PDF syllabus ağırlık çıkarıcı, harf notu sınır düzenleyici, IndexedDB senaryo kaydı/yedekleme ve tek tıkla GPA veya Final Hedefi aktarımı.
- **Kredi Ağırlıklı GPA (`#/gpa`):** 662 derslik katalog araması, otomatik kredi doldurma, Sabancı tekrar + `W`/`NA_OUT` kuralları, yerel otomatik kayıt, SUIS/BannerWeb transkript yapıştırma, fragment-tabanlı (`#/gpa?share=...`) paylaşım bağlantısı ve PNG özet indirme.
- **Mezuniyet Ortalaması (`#/diploma`):** Dönem bazlı genel GPA hesabı, tembel yüklenen Chart.js grafiği ve yerel taslak kaydı.
- **Akademik Planlama (`#/planning`):** Hedef genel GPA, ders tekrarı etkisi, çekilme senaryosu, hedef not için final hesabı, quiz ortalaması, Z-skoru karşılaştırması ve kesin dinamik programlama (DP) harf planı çözücüsü.
- **Final Sınav Programı (`#/finals`):** Arama, sınıf/dönem gruplama, "Sınavlarım" seçimi, otomatik tarih/saat çakışma uyarısı ve `.ics` takvim dışa aktarma.
- **Çevrimdışı PWA & Erişilebilirlik:** Workbox Service Worker (`sw.js`), Türkçe/İngilizce dil desteği (kalıcı), Açık/Koyu tema, `Ctrl/Cmd+K` komut + ders arama paleti.

## Geliştirme ve Doğrulama

```bash
# 1. Inline script değiştiğinde CSP hash'lerini güncelle (index.html ve _headers)
python3 refresh-csp.py

# 2. CSP uyumluluğunu doğrula (CI kontrolü)
python3 refresh-csp.py --check

# 3. Otomatik birim ve güvenlik testlerini çalıştır (Node 20+)
node --test tests/run.mjs

# 4. Yerel önizleme
python3 -m http.server 8080
```

## Dağıtım (Deployment)
- **GitHub Pages:** `.github/workflows/deploy.yml` her push’ta testleri ve CSP doğrulamasını çalıştırıp yalnızca üretim dosyalarını (`_site/`) yayınlar (`refresh-csp.py`, `tests/`, dokümanlar canlı sunucuya çıkmaz). Repository Settings → Pages → Source: **GitHub Actions** seçilmelidir.
- **Cloudflare Pages (Önerilen Ek Güvenlik):** `_headers` dosyası `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `HSTS` ve `X-Content-Type-Options: nosniff` başlıklarını otomatik uygular.

## Lisans
Kaynak kod [MIT Lisansı](LICENSE) altındadır. Paketlenmiş üçüncü parti kütüphanelerin lisansları [THIRD-PARTY-LICENSES.txt](THIRD-PARTY-LICENSES.txt), SHA-256 doğrulama özetleri [vendor-manifest.json](vendor-manifest.json) dosyasındadır.
