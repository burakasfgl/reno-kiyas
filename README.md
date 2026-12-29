# RENO-KIYAS

Bina yenileme seçeneklerini karşılaştıran basit bir web sayfası.

- Ders: Yazılım Geliştirme Gereksinimleri ve Proje Yönetimi, final projesi
- Proje: P20, Bina Yenileme Karar Destek Aracı
- Hazırlayan: Burak Sofuoğlu, 2503013044
- Demo: https://reno-kiyas.vercel.app

## Ne yapar?

Bir bina için beş yenileme seçeneğini (çatı yalıtımı, cephe yalıtımı, pencere değişimi, ısı pompası, güneş paneli) aynı ölçütlerle karşılaştırır: maliyet, yıllık kazanç, geri ödeme süresi ve CO₂ azalması.

Enerji fiyatı değişirse, hibe gelirse veya bütçe sınırlıysa sonucun nasıl değiştiğini de gösterir.

## Nasıl çalıştırılır?

Kurulum gerekmez. Demo linki açılabilir veya dosyalar indirilip `index.html` dosyası tarayıcıda açılabilir.

## Nasıl hesaplar?

1. Yıllık fatura = tüketim × birim fiyat
2. Yıllık kazanç = fatura × tasarruf oranı
3. Geri ödeme süresi = maliyet / yıllık kazanç
4. CO₂ azalması = tasarruf edilen enerji × emisyon değeri

Örnek (apartman, güneş paneli):
200.000 kWh × 0,05 € = 10.000 € fatura, %20'si 2.000 € kazanç, 24.000 € / 2.000 € = 12 yıl

## Dosyalar

| Dosya | İçinde ne var? |
|---|---|
| `index.html` | Sayfanın kendisi ve bina çizimleri |
| `stil.css` | Renkler ve sayfa düzeni |
| `veri.js` | İki örnek bina ve seçeneklerin değerleri |
| `hesap.js` | Hesaplama, sıralama ve giriş kontrolü |
| `ekran.js` | Düğmeler ve sonucun ekrana yazılması |
| `test/` | Testler, sonuçları ve ekran görüntüleri |
| `ikon.svg` | Tarayıcı sekmesindeki simge |
| `fontlar/` | Kullanılan yazı tipleri (SIL Open Font License) |

## Testler

- `node test/testler.js` hesapları kontrol eder
- `python test/arayuz_testi.py` ekranı kontrol eder

Son sonuçlar `test/test-sonuclari.txt` dosyasındadır.

## Sınırlar

- Maliyetler ve tasarruf oranları örnektir, gerçek fiyat teklifi değildir.
- Isı pompasının kullandığı elektriğin emisyonu hesaba katılmaz.
- Seçenekler tek tek hesaplanır, birlikte yapılmaları hesaba katılmaz.
- Giriş sistemi yoktur, rol düğmeyle seçilir.
