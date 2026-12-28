// HESAP TESTLERİ
// Çalıştırmak için: node test/testler.js
// Her test Word dosyasındaki bir gereksinimi (FG) kontrol eder.

const BINALAR = require("../veri.js");
const { hesapla, sirala, sayiOku, girdiKontrol, secenekDegistir } = require("../hesap.js");

let hataSayisi = 0;

// Beklenen ile çıkan sonucu karşılaştırır ve ekrana yazar
function kontrolEt(aciklama, cikan, beklenen) {
  if (cikan === beklenen) {
    console.log("  GEÇTİ  " + aciklama + ": " + cikan);
  } else {
    hataSayisi++;
    console.log("  KALDI  " + aciklama + ": " + cikan + " (beklenen: " + beklenen + ")");
  }
}

// Bir binanın bütün seçeneklerini hesaplar
function binayiHesapla(binaAdi, senaryo, deger) {
  const bina = BINALAR[binaAdi];
  return bina.secenekler.map(s => hesapla(bina.tuketim, bina.fiyat, s, senaryo, deger));
}

// Tek bir seçeneğin sonucunu verir
function sonucBul(binaAdi, id, senaryo, deger) {
  return binayiHesapla(binaAdi, senaryo, deger).find(s => s.id === id);
}

// Sayıyı virgülden sonra bir basamağa yuvarlar
function yuvarla(sayi) {
  return Math.round(sayi * 10) / 10;
}

console.log("TV-01 Seçenek kütüphanesi (FG-01)");
kontrolEt("Apartmandaki seçenek sayısı", BINALAR.apartman.secenekler.length, 5);
kontrolEt("Okuldaki seçenek sayısı", BINALAR.okul.secenekler.length, 5);

console.log("TV-02 Hatalı girişte uyarı (FG-02)");
kontrolEt("Boş tüketim uyarı veriyor", girdiKontrol(sayiOku(""), 0.05, "bugun", 0) !== "", true);
kontrolEt("Negatif tüketim uyarı veriyor", girdiKontrol(-5, 0.05, "bugun", 0) !== "", true);
kontrolEt("Sıfır fiyat uyarı veriyor", girdiKontrol(200000, 0, "bugun", 0) !== "", true);
kontrolEt("%150 hibe uyarı veriyor", girdiKontrol(200000, 0.05, "hibe", 150) !== "", true);
kontrolEt("Doğru giriş uyarı vermiyor", girdiKontrol(sayiOku("200.000"), sayiOku("0,05"), "bugun", 0), "");

console.log("TV-03 Hesap ve sıralama (FG-03)");
// Elle hesap: 200.000 x 0,05 = 10.000 € | 10.000 x %20 = 2.000 € | 24.000 / 2.000 = 12 yıl
const gunes = sonucBul("apartman", "gunes", "bugun", 0);
kontrolEt("Güneş paneli yıllık kazanç", gunes.kazanc, 2000);
kontrolEt("Güneş paneli geri ödeme süresi", gunes.sure, 12);
kontrolEt("Güneş paneli CO2 azalması", yuvarla(gunes.co2), 18.8);
const apartman = binayiHesapla("apartman", "bugun", 0);
kontrolEt("Hızlı geri ödemede ilk sıra", sirala(apartman, "sure")[0].ad, "Güneş paneli");
kontrolEt("Yüksek kazançta ilk sıra", sirala(apartman, "kazanc")[0].ad, "Isı pompası");
kontrolEt("Düşük maliyette ilk sıra", sirala(apartman, "maliyet")[0].ad, "Çatı yalıtımı");
kontrolEt("CO2 azalmasında ilk sıra", sirala(apartman, "co2")[0].ad, "Güneş paneli");

console.log("TV-05 Senaryolar (FG-05)");
kontrolEt("Fiyat %20 artınca süre", yuvarla(sonucBul("apartman", "gunes", "fiyat", 20).sure), 10);
kontrolEt("%30 hibe gelince süre", yuvarla(sonucBul("apartman", "gunes", "hibe", 30).sure), 8.4);
kontrolEt("40.000 € bütçede cephe yalıtımı uygun mu", sonucBul("apartman", "cephe", "butce", 40000).uygun, false);
kontrolEt("40.000 € bütçede ısı pompası uygun mu", sonucBul("apartman", "isi", "butce", 40000).uygun, false);
kontrolEt("40.000 € bütçede güneş paneli uygun mu", sonucBul("apartman", "gunes", "butce", 40000).uygun, true);

console.log("TV-06 Bina tipi şablonu (FG-06)");
kontrolEt("Okulda ilk sıra", sirala(binayiHesapla("okul", "bugun", 0), "sure")[0].ad, "Çatı yalıtımı");

console.log("TV-07 Rol sınırı (FG-07)");
const deneme = { maliyet: 24000, oran: 20 };
secenekDegistir("yonetici", deneme, "maliyet", 20000);
kontrolEt("Yönetici denedi, maliyet", deneme.maliyet, 24000);
secenekDegistir("muhendis", deneme, "maliyet", 20000);
kontrolEt("Mühendis değiştirdi, maliyet", deneme.maliyet, 20000);

console.log("");
if (hataSayisi === 0) {
  console.log("Bütün hesap testleri geçti.");
} else {
  console.log(hataSayisi + " kontrol kaldı.");
  process.exitCode = 1;
}
