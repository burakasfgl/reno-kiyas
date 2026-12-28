// VERİ DOSYASI
// İki örnek bina ve her bina için beş yenileme seçeneği burada durur.
//
// tuketim : binanın yıllık enerji tüketimi (kWh)
// fiyat   : 1 kWh enerjinin fiyatı (€). Eurostat fiyatlarına göre yuvarlandı.
// maliyet : seçeneğin yapım maliyeti (€). Örnek değerdir.
// oran    : seçeneğin sağladığı enerji tasarrufu (%). Örnek değerdir.
// emisyon : 1 kWh başına CO2 miktarı (kg)
//           doğal gaz 0,20 (IPCC), Türkiye elektriği 0,47 (ETKB), Almanya elektriği 0,34 (UBA)

const BINALAR = {

  apartman: {
    ad: "Apartman, İstanbul",
    tanim: "40 daireli apartman",
    tuketim: 200000,
    fiyat: 0.05,
    secenekler: [
      { id: "cati",    ad: "Çatı yalıtımı",    aciklama: "Çatıdan kaçan ısı azalır", maliyet: 16000, oran: 10, emisyon: 0.20 },
      { id: "cephe",   ad: "Cephe yalıtımı",   aciklama: "Dış duvarlar kaplanır",    maliyet: 60000, oran: 25, emisyon: 0.20 },
      { id: "pencere", ad: "Pencere değişimi", aciklama: "Üç camlı pencere takılır", maliyet: 30000, oran: 10, emisyon: 0.20 },
      { id: "isi",     ad: "Isı pompası",      aciklama: "Kazan yerine ısı pompası", maliyet: 45000, oran: 30, emisyon: 0.20 },
      { id: "gunes",   ad: "Güneş paneli",     aciklama: "Çatıda elektrik üretilir", maliyet: 24000, oran: 20, emisyon: 0.47 }
    ]
  },

  okul: {
    ad: "Okul, Leipzig",
    tanim: "İlkokul binası",
    tuketim: 100000,
    fiyat: 0.20,
    secenekler: [
      { id: "cati",    ad: "Çatı yalıtımı",    aciklama: "Çatıdan kaçan ısı azalır", maliyet: 20000, oran: 20, emisyon: 0.20 },
      { id: "cephe",   ad: "Cephe yalıtımı",   aciklama: "Dış duvarlar kaplanır",    maliyet: 90000, oran: 30, emisyon: 0.20 },
      { id: "pencere", ad: "Pencere değişimi", aciklama: "Üç camlı pencere takılır", maliyet: 40000, oran: 10, emisyon: 0.20 },
      { id: "isi",     ad: "Isı pompası",      aciklama: "Kazan yerine ısı pompası", maliyet: 70000, oran: 35, emisyon: 0.20 },
      { id: "gunes",   ad: "Güneş paneli",     aciklama: "Çatıda elektrik üretilir", maliyet: 36000, oran: 30, emisyon: 0.34 }
    ]
  }

};

// Test dosyası bu veriyi kullanabilsin diye dışarı açılır. Tarayıcıda bu satır çalışmaz.
if (typeof module !== "undefined") {
  module.exports = BINALAR;
}
