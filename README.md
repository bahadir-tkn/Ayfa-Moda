# Ayfa Moda

Isparta Fatih Çarşısı'ndaki kadın ve tesettür giyim butiği Ayfa Moda için tek sayfalık web sitesi.

Derleme adımı yok. Statik HTML, CSS ve JavaScript; tüm yollar göreli olduğu için GitHub Pages alt dizininde (`kullanici.github.io/Ayfa-Moda/`) ve herhangi bir statik barındırmada çalışır. Yazı tipleri yerelde (`assets/fonts`), dış kaynağa istek yok.

```
index.html          sayfa (içerik + JSON-LD)
assets/css/site.css stiller ("Askılık" sahnesi, etiketler, Kapı 35 bölümü)
assets/js/site.js   askılık (dikey kaydırma -> yatay ilerleme), askı sallanması, büyük görsel penceresi, açık/kapalı durumu
assets/img/         logo, ürün fotoğrafları (600/1200 px JPEG + WebP)
assets/fonts/       Bodoni Moda (düz + italik) + Hanken Grotesk (OFL)
VARLIKLAR.md        her görselin kaynağı, doğrulama durumu ve eksik varlıklar
```

Yerelde denemek için: `python3 -m http.server` ve tarayıcıda `http://localhost:8000/`. (Dosyayı doğrudan `file://` ile açınca yazı tipleri tarayıcı kuralı yüzünden yüklenmez.)

## Tasarım fikri: "Askılık"

Sayfa, mağazadaki altın bir askılığın önünde yürümek gibi kurgulandı. Dikey kaydırma (fare tekerleği, dokunmatik yüzeyde yatay kaydırma, telefonda parmakla iki yöne kaydırma, klavyede ok tuşları) askı borusu boyunca yatay ilerletir. Her fotoğraf mandallı bir askıda asılı; yanındaki karton etikette fotoğraf numarası, kısa tarif ve WhatsApp'tan sorma düğmesi var. Askılar kaydırma hızına göre hafifçe sallanır (hareket azaltma tercihinde sallanma kapanır). Askının sonunda mağazanın kapısı: "İç kapı 35" bölümünde adres, canlı açık/kapalı durumu, saatler ve iletişim.

JavaScript kapalıysa askılık normal yatay kaydırılabilir bir şerit olarak çalışır.

## İçerik kaynağı

İşletme bilgileri "Ayfa Moda Kaynak Dosyası"ndan (27.11.2026) ve kullanıcının paylaştığı Instagram ekran görüntüsünden alınmıştır: telefon / WhatsApp, adres (Merkez / Isparta olarak düzeltilmiş), çalışma saatleri, Instagram, Facebook, e-posta, Google puanı (5,0, 12 yorum, 27.11.2026 itibarıyla), iki müşteri yorumu (birebir) ve ödeme yöntemleri. Fiyat, ürün adı, beden, stok, kargo veya kuruluş yılı gibi kaynakta olmayan bilgi eklenmemiştir.

**Logo ve fotoğraflar** proje sahibi tarafından yüklenmiş, sitede kullanımları için 28 Kasım 2026'da onay verilmiştir. Ayrıntı ve kalan eksikler: [VARLIKLAR.md](VARLIKLAR.md).

Çalışma saatleri üç yerde aynı tutulmalıdır: `index.html` içindeki tablo ve JSON-LD, `assets/js/site.js` içindeki `HOURS`.

## Yayına almadan önce

- [x] Logo ve fotoğrafların kullanım onayı (28.11.2026)
- [ ] Yayın adresi: `index.html` başındaki yorumdaki canonical, og:url ve og:image satırlarını gerçek adresle açın
- [ ] Gerçek kategoriler gelirse koleksiyona filtre ekleme
- [ ] Satış modeli, kargo, iade ve değişim koşulları
- [ ] Beden aralığı ve fiyat gösterimi
- [ ] İletişim formu veya e-ticaret eklenecekse ticari unvan, vergi bilgileri ve KVKK metni
