// HESAP DOSYASI
// Bütün hesaplar burada yapılır. Ekranla ilgili kod yoktur, bu yüzden tek başına test edilebilir.

// Bir seçeneğin sonucunu hesaplar.
// senaryo: "bugun", "fiyat", "hibe" veya "butce"
// deger  : senaryonun sayısı (fiyat değişimi %, hibe oranı % veya bütçe sınırı €)
function hesapla(tuketim, fiyat, secenek, senaryo, deger) {
  let birimFiyat = fiyat;
  let maliyet = secenek.maliyet;
  let uygun = true;

  // Senaryo neyi değiştiriyor?
  if (senaryo === "fiyat") {
    birimFiyat = fiyat * (100 + deger) / 100;
  }
  if (senaryo === "hibe") {
    maliyet = secenek.maliyet * (100 - deger) / 100;
  }
  if (senaryo === "butce" && maliyet > deger) {
    uygun = false;
  }

  // 1. Yıllık fatura
  const fatura = tuketim * birimFiyat;
  // 2. Yıllık kazanç
  const kazanc = fatura * secenek.oran / 100;
  // 3. Geri ödeme süresi (yıl)
  const sure = maliyet / kazanc;
  // 4. CO2 azalması (kg değeri 1000'e bölünür, ton olur)
  const tasarruf = tuketim * secenek.oran / 100;
  const co2 = tasarruf * secenek.emisyon / 1000;

  return {
    id: secenek.id,
    ad: secenek.ad,
    aciklama: secenek.aciklama,
    oran: secenek.oran,
    emisyon: secenek.emisyon,
    ilkMaliyet: secenek.maliyet, // hibe düşülmeden önceki maliyet
    maliyet: maliyet,
    birimFiyat: birimFiyat,
    fatura: fatura,
    kazanc: kazanc,
    sure: sure,
    tasarruf: tasarruf,
    co2: co2,
    uygun: uygun                 // bütçeye uyuyor mu?
  };
}

// Sonuçları seçilen ölçüte göre sıralar.
// olcut: "sure", "kazanc", "maliyet" veya "co2"
function sirala(sonuclar, olcut) {
  const liste = sonuclar.slice(); // asıl liste bozulmasın diye kopyası alınır

  liste.sort(function (a, b) {
    // Bütçeye uymayanlar en sona gider
    if (a.uygun && !b.uygun) return -1;
    if (!a.uygun && b.uygun) return 1;

    // Süre ve maliyette küçük olan, kazanç ve CO2'de büyük olan iyidir
    if (olcut === "sure" || olcut === "maliyet") {
      return a[olcut] - b[olcut];
    }
    return b[olcut] - a[olcut];
  });

  return liste;
}

// Kutuya yazılan metni sayıya çevirir. "200.000" ve "0,05" gibi Türkçe yazımları anlar.
function sayiOku(metin) {
  metin = String(metin).trim();
  if (metin === "") return NaN;

  if (metin.includes(",")) {
    // Virgül varsa noktalar binlik ayracıdır
    metin = metin.replaceAll(".", "").replace(",", ".");
  } else {
    // "200.000" yazımında nokta binlik ayracı, "0.125" yazımında ondalıktır
    const parcalar = metin.split(".");
    const sonParca = parcalar[parcalar.length - 1];
    if (parcalar.length > 1 && sonParca.length === 3 && parcalar[0] !== "0") {
      metin = parcalar.join("");
    }
  }
  return Number(metin);
}

// Girilen değerleri kontrol eder. Sorun varsa uyarı metnini, yoksa boş metin döndürür.
function girdiKontrol(tuketim, fiyat, senaryo, deger) {
  if (!Number.isFinite(tuketim) || tuketim <= 0) {
    return "Yıllık tüketim sıfırdan büyük bir sayı olmalı.";
  }
  if (!Number.isFinite(fiyat) || fiyat <= 0) {
    return "Enerji fiyatı sıfırdan büyük bir sayı olmalı.";
  }
  if (!Number.isFinite(deger)) {
    return "Senaryo değeri bir sayı olmalı.";
  }
  if (senaryo === "fiyat" && (deger < -50 || deger > 200)) {
    return "Fiyat değişimi %-50 ile %200 arasında olmalı.";
  }
  if (senaryo === "hibe" && (deger < 0 || deger > 90)) {
    return "Hibe oranı %0 ile %90 arasında olmalı.";
  }
  if (senaryo === "butce" && deger <= 0) {
    return "Bütçe sınırı sıfırdan büyük bir sayı olmalı.";
  }
  return "";
}

// Seçeneğin maliyetini veya tasarruf oranını değiştirir. Bunu yalnızca mühendis yapabilir.
// Sorun varsa uyarı metnini, yoksa boş metin döndürür.
function secenekDegistir(rol, secenek, alan, deger) {
  if (rol !== "muhendis") {
    return "Bu değeri yalnızca mühendis değiştirebilir.";
  }
  if (!Number.isFinite(deger) || deger <= 0) {
    return "Değer sıfırdan büyük bir sayı olmalı.";
  }
  if (alan === "oran" && deger > 100) {
    return "Tasarruf oranı 100'den büyük olamaz.";
  }
  secenek[alan] = deger;
  return "";
}

// Test dosyası bu fonksiyonları kullanabilsin diye dışarı açılır. Tarayıcıda bu satır çalışmaz.
if (typeof module !== "undefined") {
  module.exports = { hesapla, sirala, sayiOku, girdiKontrol, secenekDegistir };
}
