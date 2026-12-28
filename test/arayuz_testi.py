# EKRAN TESTLERİ
# Sayfayı Chrome'da açar, kullanıcı gibi tıklar ve sonucu kontrol eder.
# Kurulum:    pip install playwright   (bilgisayarda Google Chrome da olmalı)
# Çalıştırma: python test/arayuz_testi.py

from pathlib import Path
from playwright.sync_api import sync_playwright

KLASOR = Path(__file__).resolve().parent
SAYFA = (KLASOR.parent / "index.html").as_uri()


def kontrol_et(aciklama, dogru_mu):
    if dogru_mu:
        print("  GEÇTİ ", aciklama)
    else:
        print("  KALDI ", aciklama)


with sync_playwright() as p:
    tarayici = p.chromium.launch(channel="chrome")
    sayfa = tarayici.new_page(viewport={"width": 1280, "height": 800})

    # Sayfanın yaptığı bütün istekler ve hatalar kaydedilir
    istekler = []
    hatalar = []
    sayfa.on("request", lambda istek: istekler.append(istek.url))
    sayfa.on("pageerror", lambda hata: hatalar.append(str(hata)))

    sayfa.goto(SAYFA)
    sayfa.wait_for_timeout(500)
    sayfa.screenshot(path=KLASOR / "ekran-apartman.png", full_page=True)

    print("TV-04 Hesap açıklaması (FG-04)")
    gorunen = 0
    for bina in ["apartman", "okul"]:
        sayfa.click(f"#bina [data-secim={bina}]")
        for secenek in ["cati", "cephe", "pencere", "isi", "gunes"]:
            sayfa.click(f"[data-nasil={secenek}]")
            if sayfa.locator(".adimlar li").count() == 4:
                gorunen += 1
    kontrol_et(f"10 hesabın {gorunen} tanesi 4 adımda göründü", gorunen == 10)

    print("TV-05 Senaryolar ekranda (FG-05)")
    sayfa.click("#senaryo [data-secim=hibe]")
    sayfa.screenshot(path=KLASOR / "ekran-okul-hibe.png", full_page=True)
    cevap = sayfa.inner_text("#cevap").replace("\u00a0", " ")
    kontrol_et("Okulda %30 hibe ile süre 3,5 yıl yazdı", "3,5 yıl" in cevap)
    sayfa.click("#bina [data-secim=apartman]")
    sayfa.click("#senaryo [data-secim=butce]")
    kontrol_et("40.000 € bütçede 2 seçenek elendi", sayfa.locator(".elendi").count() == 2)
    sayfa.fill("#senaryo-degeri", "10.000")
    kontrol_et("10.000 € bütçede uyarı yazdı", "uyan seçenek yok" in sayfa.inner_text("#cevap"))

    print("TV-02 Hatalı giriş ekranda (FG-02)")
    sayfa.fill("#tuketim", "-5")
    kontrol_et("Negatif tüketimde uyarı çıktı", "Yıllık tüketim" in sayfa.inner_text("#hata"))
    kontrol_et("Hatalı girişte sonuç gizlendi", sayfa.locator(".satir").count() == 0)
    sayfa.fill("#tuketim", "200.000")

    print("TV-07 Roller ekranda (FG-07)")
    kontrol_et("Yönetici değer kutusu görmüyor", sayfa.locator("#liste input").count() == 0)
    sayfa.click("#senaryo [data-secim=bugun]")
    sayfa.click("#rol [data-secim=muhendis]")
    kontrol_et("Mühendis 10 değer kutusu görüyor", sayfa.locator("#liste input").count() == 10)
    kutu = sayfa.locator("[data-secenek=gunes][data-alan=maliyet]")
    kutu.fill("20.000")
    kutu.press("Tab")
    satir = sayfa.inner_text("#satir-gunes").replace("\u00a0", " ")
    kontrol_et("Maliyet 20.000 € olunca süre 10 yıl oldu", "10 yıl" in satir)

    print("TV-08 Hız (KG-01)")
    en_yavas = 0
    for i in range(20):
        sure = sayfa.evaluate("() => { const bas = performance.now(); ekraniGuncelle(); document.body.offsetHeight; return performance.now() - bas; }")
        en_yavas = max(en_yavas, sure)
    kontrol_et(f"20 denemenin en yavaşı {en_yavas:.0f} ms (sınır 2000 ms)", en_yavas < 2000)

    print("TV-09 Veri dışarı gitmiyor (KG-02)")
    dis_istekler = [adres for adres in istekler if not adres.startswith("file:")]
    kontrol_et(f"Dış sunucuya {len(dis_istekler)} istek", len(dis_istekler) == 0)

    print("Ek kontroller")
    kontrol_et(f"Sayfada {len(hatalar)} kod hatası", len(hatalar) == 0)
    sayfa.set_viewport_size({"width": 360, "height": 740})
    tasma = sayfa.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    kontrol_et("Telefonda sayfa yana taşmıyor", tasma <= 0)

    tarayici.close()
