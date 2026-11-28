# Ayfa Moda

Isparta Fatih Çarşısı'ndaki kadın ve tesettür giyim butiği Ayfa Moda için tek sayfalık web sitesi.

Derleme adımı yok. Statik HTML, CSS ve JavaScript; tüm yollar göreli olduğu için GitHub Pages alt dizininde (`kullanici.github.io/Ayfa-Moda/`) ve herhangi bir statik barındırmada çalışır. Yazı tipleri yerelde (`assets/fonts`), dış kaynağa istek yok.

```
index.html          sayfa (içerik + JSON-LD)
assets/css/site.css stiller ve hareket sistemi
assets/js/site.js   menü, büyük görsel penceresi, açık/kapalı durumu, parallax, görünürlük animasyonları
assets/img/         logo, ürün fotoğrafları (600/1200 px JPEG + WebP)
assets/fonts/       Bodoni Moda + Jost (OFL)
VARLIKLAR.md        her görselin kaynağı, doğrulama durumu ve eksik varlıklar
```

Yerelde denemek için: `python3 -m http.server` ve tarayıcıda `http://localhost:8000/`. (Dosyayı doğrudan `file://` ile açınca yazı tipleri tarayıcı kuralı yüzünden yüklenmez.)

## İçerik kaynağı

İşletme bilgileri "Ayfa Moda Kaynak Dosyası"ndan (27.11.2026) ve kullanıcının paylaştığı Instagram ekran görüntüsünden alınmıştır: telefon / WhatsApp, adres (Merkez / Isparta olarak düzeltilmiş), çalışma saatleri, Instagram, Facebook, e-posta, Google puanı (5,0, 12 yorum, 27.11.2026 itibarıyla), iki müşteri yorumu (birebir) ve ödeme yöntemleri. Fiyat, ürün adı, beden, stok, kargo veya kuruluş yılı gibi kaynakta olmayan bilgi eklenmemiştir.

**Logo ve fotoğraflar** proje sahibi tarafından yüklenmiştir; işletme onayı ve kullanım izni henüz teyit edilmemiştir. Ayrıntı ve eksik liste: [VARLIKLAR.md](VARLIKLAR.md). Bu teyit gelmeden site yayına hazır değildir.

Çalışma saatleri üç yerde aynı tutulmalıdır: `index.html` içindeki tablo ve JSON-LD, `assets/js/site.js` içindeki `HOURS`.

## Yayına almadan önce

- [ ] Logo ve fotoğrafların işletme onayı ve kullanım izni (VARLIKLAR.md)
- [ ] Yayın adresi: `index.html` başındaki yorumdaki canonical, og:url ve og:image satırlarını gerçek adresle açın
- [ ] Gerçek kategoriler gelirse koleksiyona filtre ekleme
- [ ] Satış modeli, kargo, iade ve değişim koşulları
- [ ] Beden aralığı ve fiyat gösterimi
- [ ] İletişim formu veya e-ticaret eklenecekse ticari unvan, vergi bilgileri ve KVKK metni
