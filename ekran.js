// EKRAN DOSYASI
// Kullanıcının seçimlerini okur, hesabı yaptırır ve sonucu sayfaya yazar.

// Kullanıcının o anki seçimleri
let rol = "yonetici";
let bina = "apartman";
let senaryo = "bugun";
let olcut = "sure";
let acikSecenek = ""; // "Nasıl hesaplandı?" bölümü açık olan seçenek

// Her senaryonun sayısı. Kullanıcı ekrandan değiştirebilir.
const senaryoDegeri = { bugun: 0, fiyat: 20, hibe: 30, butce: 40000 };

// Ekranda görünen yazılar
const OLCUT_ADI = {
  sure: "Geri ödeme süresi",
  kazanc: "Yıllık kazanç",
  maliyet: "Maliyet",
  co2: "Yıllık CO₂ azalması"
};
const SENARYO_ETIKETI = {
  bugun: "",
  fiyat: "Fiyat değişimi (%)",
  hibe: "Hibe oranı (%)",
  butce: "Bütçe sınırı (€)"
};
const SENARYO_NOTU = {
  bugun: "Bugünkü enerji fiyatı, hibe yok, bütçe sınırı yok.",
  fiyat: "Fiyat artarsa her tasarruf daha değerli olur. Düşüşü denemek için eksi değer yazın.",
  hibe: "Hibe maliyetin bir kısmını karşılar, geri ödeme kalan tutara göre hesaplanır.",
  butce: "Sınırı aşan seçenekler elenir ve sona alınır."
};

// ---------- Yardımcı fonksiyonlar ----------

// Sayfadaki elemanı id ile bulur
function bul(id) {
  return document.getElementById(id);
}

// Sayıyı Türkçe biçimde yazar: 24000 -> 24.000
function sayiYaz(sayi, basamak) {
  return sayi.toLocaleString("tr-TR", { maximumFractionDigits: basamak });
}

// Sayıyı birimiyle yazar. "\u00a0" sayı ile birimi aynı satırda tutan boşluktur.
function euroYaz(sayi) { return sayiYaz(sayi, 0) + "\u00a0€"; }
function yilYaz(sayi)  { return sayiYaz(sayi, 1) + "\u00a0yıl"; }
function tonYaz(sayi)  { return sayiYaz(sayi, 1) + "\u00a0ton"; }

// Seçilen ölçütün değerini doğru birimle yazar
function olcutDegeriYaz(sayi) {
  if (olcut === "sure") return yilYaz(sayi);
  if (olcut === "co2") return tonYaz(sayi);
  return euroYaz(sayi);
}

// Senaryoyu cümle başı olarak yazar
function senaryoYaz(ad) {
  const deger = senaryoDegeri[ad];
  if (ad === "fiyat" && deger < 0) return "Enerji fiyatı %" + sayiYaz(-deger, 1) + " düşerse";
  if (ad === "fiyat") return "Enerji fiyatı %" + sayiYaz(deger, 1) + " artarsa";
  if (ad === "hibe") return "%" + sayiYaz(deger, 1) + " hibe gelirse";
  if (ad === "butce") return euroYaz(deger) + " bütçeyle";
  return "Bugünkü durumda";
}

// Seçili binanın beş seçeneğini verilen senaryoya göre hesaplar
function hepsiniHesapla(tuketim, fiyat, senaryoAdi) {
  const sonuclar = [];
  for (const secenek of BINALAR[bina].secenekler) {
    sonuclar.push(hesapla(tuketim, fiyat, secenek, senaryoAdi, senaryoDegeri[senaryoAdi]));
  }
  return sonuclar;
}

// ---------- Sayfa parçaları ----------

// En üstteki cevap cümlesi
function cevapCumlesi(ilk) {
  if (!ilk.uygun) {
    return "Bu bütçeye uyan seçenek yok. Sınırı yükseltin.";
  }
  const bas = senaryoYaz(senaryo);
  const ad = ilk.ad.toLocaleLowerCase("tr-TR");

  if (olcut === "sure") {
    return `${bas} en kısa geri ödeme ${ad} seçeneğinde: ${euroYaz(ilk.maliyet)} yatırım ${yilYaz(ilk.sure)} içinde geri döner.`;
  }
  if (olcut === "kazanc") {
    return `${bas} en yüksek kazanç ${ad} seçeneğinde: yılda ${euroYaz(ilk.kazanc)}.`;
  }
  if (olcut === "maliyet") {
    return `${bas} en düşük maliyet ${ad} seçeneğinde: ${euroYaz(ilk.maliyet)}.`;
  }
  return `${bas} en çok CO₂ azaltan seçenek ${ad}: yılda ${tonYaz(ilk.co2)}.`;
}

// "Nasıl hesaplandı?" bölümündeki dört adım
function hesapAdimlari(tuketim, s) {
  // Hibe varsa önce kalan maliyet gösterilir
  let hibeSatiri = "";
  if (senaryo === "hibe") {
    const kalanOran = 100 - senaryoDegeri.hibe;
    hibeSatiri = `${euroYaz(s.ilkMaliyet)} × %${sayiYaz(kalanOran, 1)} = ${euroYaz(s.maliyet)}<br>`;
  }

  let emisyonNotu = "Doğal gazın yayımlanmış emisyon değeri, yuvarlandı.";
  if (s.id === "gunes") {
    emisyonNotu = "Şebeke elektriğinin yayımlanmış emisyon değeri, yuvarlandı.";
  }

  return `
    <ol class="adimlar">
      <li>
        <span>Yıllık fatura</span>
        <b>${sayiYaz(tuketim, 0)}\u00a0kWh × ${sayiYaz(s.birimFiyat, 3)}\u00a0€ = ${euroYaz(s.fatura)}</b>
        <i>Tüketim faturadan. Fiyat Eurostat'a göre yuvarlandı.</i>
      </li>
      <li>
        <span>Yıllık kazanç</span>
        <b>${euroYaz(s.fatura)} × %${sayiYaz(s.oran, 1)} = ${euroYaz(s.kazanc)}</b>
        <i>Tasarruf oranı varsayımdır, mühendis kontrol eder.</i>
      </li>
      <li>
        <span>Geri ödeme süresi</span>
        <b>${hibeSatiri}${euroYaz(s.maliyet)} / ${euroYaz(s.kazanc)} = ${yilYaz(s.sure)}</b>
        <i>Maliyet varsayımdır, gerçek fiyat alınınca güncellenir.</i>
      </li>
      <li>
        <span>CO₂ azalması</span>
        <b>${sayiYaz(s.tasarruf, 0)}\u00a0kWh × ${sayiYaz(s.emisyon, 2)}\u00a0kg = ${tonYaz(s.co2)}</b>
        <i>${emisyonNotu}</i>
      </li>
    </ol>`;
}

// Mühendisin değiştirebildiği iki kutu
function muhendisKutulari(s) {
  return `
    <div class="muhendis">
      <label>Maliyet (€)
        <input inputmode="decimal" data-secenek="${s.id}" data-alan="maliyet" value="${sayiYaz(s.ilkMaliyet, 0)}">
      </label>
      <label>Tasarruf oranı (%)
        <input inputmode="decimal" data-secenek="${s.id}" data-alan="oran" value="${sayiYaz(s.oran, 1)}">
      </label>
    </div>`;
}

// Listedeki bir seçeneğin satırı
// bugunku: aynı seçeneğin bugünkü sonucu, enBuyuk: çubuğun %100'üne karşılık gelen değer
function satirYap(tuketim, s, bugunku, ilkMi, enBuyuk) {
  const uzunluk = s[olcut] / enBuyuk * 100;
  const bugunkuUzunluk = bugunku[olcut] / enBuyuk * 100;

  let sinif = "satir " + s.id;
  let aciklama = s.aciklama;
  let rozet = "";
  if (!s.uygun) {
    sinif += " elendi";
    aciklama = "Bütçe sınırını aşıyor";
  } else if (ilkMi) {
    sinif += " kazanan";
    rozet = `<em class="rozet">Bu ölçütte ilk sırada</em>`;
  }

  // Hibe varsa eski maliyet üstü çizili gösterilir
  let eskiMaliyet = "";
  if (s.maliyet !== s.ilkMaliyet) {
    eskiMaliyet = `<s>${euroYaz(s.ilkMaliyet)}</s>`;
  }

  // Sonuç bugünkünden farklıysa kesik çizgi eklenir
  let kesikCizgi = "";
  let yaziYeri = uzunluk;
  if (s[olcut] !== bugunku[olcut]) {
    kesikCizgi = `<div class="kesik-cizgi" style="left:${bugunkuUzunluk}%"></div>`;
    yaziYeri = Math.max(uzunluk, bugunkuUzunluk);
  }

  let kutular = "";
  if (rol === "muhendis") {
    kutular = muhendisKutulari(s);
  }

  let adimlar = "";
  let dugmeYazisi = "Nasıl hesaplandı?";
  if (acikSecenek === s.id) {
    adimlar = hesapAdimlari(tuketim, s);
    dugmeYazisi = "Hesabı kapat";
  }

  return `
    <article class="${sinif}" id="satir-${s.id}">
      <div class="bilgiler">
        <div class="isim"><div>${s.ad}<small>${aciklama}</small>${rozet}</div></div>
        <div class="deger"><span>Maliyet</span><b>${euroYaz(s.maliyet)}</b>${eskiMaliyet}</div>
        <div class="deger"><span>Yıllık kazanç</span><b>${euroYaz(s.kazanc)}</b></div>
        <div class="deger"><span>Geri ödeme</span><b>${yilYaz(s.sure)}</b></div>
        <div class="deger"><span>CO₂ azalması</span><b>${tonYaz(s.co2)}</b></div>
        <div class="grafik">
          <span>${OLCUT_ADI[olcut]}</span>
          <div class="yol">
            <div class="cubuk" style="width:${uzunluk}%"></div>
            ${kesikCizgi}
            <div class="cubuk-yazi" style="left:${yaziYeri}%">${olcutDegeriYaz(s[olcut])}</div>
          </div>
        </div>
      </div>
      ${kutular}
      <button class="nasil" data-nasil="${s.id}">${dugmeYazisi}</button>
      ${adimlar}
    </article>`;
}

// Sayfanın altındaki tablo: her senaryoda ilk sırada hangi seçenek var?
function ozetTablosu(tuketim, fiyat) {
  let satirlar = "";
  let siraDegisti = false;
  const bugunIlk = sirala(hepsiniHesapla(tuketim, fiyat, "bugun"), olcut)[0];

  for (const ad of ["bugun", "fiyat", "hibe", "butce"]) {
    const ilk = sirala(hepsiniHesapla(tuketim, fiyat, ad), olcut)[0];

    if (ilk.uygun) {
      satirlar += `<tr><td>${senaryoYaz(ad)}</td><td><span class="nokta ${ilk.id}"></span>${ilk.ad}</td><td>${olcutDegeriYaz(ilk[olcut])}</td></tr>`;
    } else {
      satirlar += `<tr><td>${senaryoYaz(ad)}</td><td>Uyan seçenek yok</td><td></td></tr>`;
    }

    if (ilk.id !== bugunIlk.id || !ilk.uygun) {
      siraDegisti = true;
    }
  }

  let yorum = `${bugunIlk.ad} dört senaryoda da ilk sırada. Fiyat ve hibe bütün seçenekleri aynı oranda etkiler, bu yüzden sırayı değil sonuçları değiştirir.`;
  if (siraDegisti) {
    yorum = "Bütçe sınırı ilk sırayı değiştiriyor. Fiyat ve hibe ise bütün seçenekleri aynı oranda etkilediği için sırayı değiştirmez.";
  }

  return `
    <h2>Dört senaryoda ilk sıra</h2>
    <p>${yorum}</p>
    <table>
      <thead><tr><th>Senaryo</th><th>İlk sıradaki seçenek</th><th>${OLCUT_ADI[olcut]}</th></tr></thead>
      <tbody>${satirlar}</tbody>
    </table>`;
}

// ---------- Ekranı güncelleme ----------

// Bir gruptaki düğmelerden seçili olanı işaretler
function dugmeleriIsaretle(grupId, secilen) {
  for (const dugme of bul(grupId).querySelectorAll("button")) {
    dugme.setAttribute("aria-pressed", dugme.dataset.secim === secilen);
  }
}

// Seçimlere göre bütün ekranı yeniden yazar
function ekraniGuncelle() {
  dugmeleriIsaretle("rol", rol);
  dugmeleriIsaretle("bina", bina);
  dugmeleriIsaretle("senaryo", senaryo);
  dugmeleriIsaretle("olcut", olcut);

  bul("tanim").textContent = BINALAR[bina].tanim + ". Beş yenileme seçeneği maliyet, kazanç, geri ödeme süresi ve CO₂ azalması açısından karşılaştırılıyor.";
  bul("resim-apartman").hidden = bina !== "apartman";
  bul("resim-okul").hidden = bina !== "okul";
  bul("senaryo-kutusu").hidden = senaryo === "bugun";
  bul("senaryo-etiketi").textContent = SENARYO_ETIKETI[senaryo];
  bul("senaryo-notu").textContent = SENARYO_NOTU[senaryo];

  // 1. Girilen değerleri oku
  const tuketim = sayiOku(bul("tuketim").value);
  const fiyat = sayiOku(bul("fiyat").value);
  let deger = 0;
  if (senaryo !== "bugun") {
    deger = sayiOku(bul("senaryo-degeri").value);
  }

  // 2. Hata varsa uyar ve dur
  const hata = girdiKontrol(tuketim, fiyat, senaryo, deger);
  bul("hata").textContent = hata;
  if (hata !== "") {
    bul("cevap").textContent = "Sonuç için girilen değerleri düzeltin.";
    bul("liste").innerHTML = "";
    bul("ozet").innerHTML = "";
    return;
  }
  senaryoDegeri[senaryo] = deger;

  // 3. Hesapla ve sırala
  const bugunkuler = hepsiniHesapla(tuketim, fiyat, "bugun");
  const sonuclar = sirala(hepsiniHesapla(tuketim, fiyat, senaryo), olcut);
  const ilk = sonuclar[0];

  // 4. Çubukların boyu için en büyük değeri bul (sağda yazıya yer kalsın diye 1,45 ile çarpılır)
  let enBuyuk = 0;
  for (const s of sonuclar.concat(bugunkuler)) {
    enBuyuk = Math.max(enBuyuk, s[olcut]);
  }
  enBuyuk = enBuyuk * 1.45;

  // 5. Sonucu sayfaya yaz
  let satirlar = "";
  for (const s of sonuclar) {
    const bugunku = bugunkuler.find(b => b.id === s.id);
    satirlar += satirYap(tuketim, s, bugunku, s === ilk, enBuyuk);
  }
  if (senaryo === "fiyat" || senaryo === "hibe") {
    satirlar += `<p class="not">Kesik çizgi bugünkü durumu gösterir.</p>`;
  }
  bul("cevap").textContent = cevapCumlesi(ilk);
  bul("liste").innerHTML = satirlar;
  bul("ozet").innerHTML = ozetTablosu(tuketim, fiyat);

  // 6. Resimde ilgili yeri renklendir: hesabı açık olan seçenek, yoksa ilk sıradaki
  bul("resimler").className = "secili-" + (acikSecenek || ilk.id);
}

// Binanın hazır değerlerini kutulara yazar
function binayiYukle() {
  bul("tuketim").value = sayiYaz(BINALAR[bina].tuketim, 0);
  bul("fiyat").value = BINALAR[bina].fiyat.toLocaleString("tr-TR", { minimumFractionDigits: 2 });
}

// ---------- Tıklama ve yazma olayları ----------

bul("rol").addEventListener("click", function (olay) {
  if (!olay.target.dataset.secim) return; // düğmelerin arasına tıklandıysa bir şey yapma
  rol = olay.target.dataset.secim;
  ekraniGuncelle();
});

bul("bina").addEventListener("click", function (olay) {
  if (!olay.target.dataset.secim) return;
  bina = olay.target.dataset.secim;
  acikSecenek = "";
  binayiYukle();
  ekraniGuncelle();
});

bul("senaryo").addEventListener("click", function (olay) {
  if (!olay.target.dataset.secim) return;
  senaryo = olay.target.dataset.secim;
  acikSecenek = "";
  bul("senaryo-degeri").value = sayiYaz(senaryoDegeri[senaryo], 1);
  ekraniGuncelle();
});

bul("olcut").addEventListener("click", function (olay) {
  if (!olay.target.dataset.secim) return;
  olcut = olay.target.dataset.secim;
  acikSecenek = "";
  ekraniGuncelle();
});

// Kutulara yazı yazıldıkça sonuç yenilenir
bul("tuketim").addEventListener("input", ekraniGuncelle);
bul("fiyat").addEventListener("input", ekraniGuncelle);
bul("senaryo-degeri").addEventListener("input", ekraniGuncelle);

// "Nasıl hesaplandı?" düğmesi hesabı açar veya kapatır
bul("liste").addEventListener("click", function (olay) {
  const id = olay.target.dataset.nasil;
  if (!id) return;
  if (acikSecenek === id) {
    acikSecenek = "";
  } else {
    acikSecenek = id;
  }
  ekraniGuncelle();
  // Liste yeniden yazıldığı için klavye odağı aynı düğmeye geri verilir
  document.querySelector(`[data-nasil="${id}"]`).focus();
});

// Mühendis bir değeri değiştirdiğinde
bul("liste").addEventListener("change", function (olay) {
  const id = olay.target.dataset.secenek;
  if (!id) return;
  const secenek = BINALAR[bina].secenekler.find(s => s.id === id);
  const hata = secenekDegistir(rol, secenek, olay.target.dataset.alan, sayiOku(olay.target.value));
  ekraniGuncelle();
  bul("hata").textContent = hata;
});

// Resimdeki bir parçaya tıklanınca o seçeneğin hesabı açılır
bul("resimler").addEventListener("click", function (olay) {
  const parca = olay.target.closest("[data-parca]");
  if (!parca) return;
  acikSecenek = parca.dataset.parca;
  ekraniGuncelle();
});

// Sayfa ilk açıldığında
binayiYukle();
ekraniGuncelle();
