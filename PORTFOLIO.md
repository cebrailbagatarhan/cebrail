# Cebrail Bağatarhan — kişisel portföy

Site dosyaları `docs/` klasöründe. HTML, CSS ve JavaScript ile çalışır; üretim için paket kurulumu, derleme veya API anahtarı gerekmez.

- Türkçe açılış ve hatırlanan İngilizce tercihi
- On proje (ikisinin kaynak kodu gizli, bağlantısız), deneyim zaman çizelgesi, kategori filtreleri ve erişilebilir proje detayı pencereleri
- Bigg 50M deneyinde PPL / token-saniye karşılaştırması
- Mobil menü, klavye desteği ve azaltılmış hareket tercihi
- JavaScript kapalıyken de erişilebilir içerik ve kaynak bağlantıları


## Tasarım önizlemesi

![Portföyün masaüstü görünümü](preview/portfolio-desktop.jpg)

<details>
<summary>Mobil görünümü aç</summary>

<img src="preview/portfolio-mobile.jpg" width="390" alt="Portföyün mobil görünümü" />

</details>

<details>
<summary>Tüm sayfayı gör</summary>

![Portföyün tüm sayfa görünümü](preview/portfolio-full.jpg)

</details>

[Site dosyalarını ZIP olarak indir](https://github.com/cebrailbagatarhan/cebrail/archive/refs/heads/main.zip)

## Tarayıcıda açmak

`docs/index.html` dosyasını tarayıcıda açabilir veya repo kökünde `python -m http.server 8000 --directory docs` çalıştırıp `http://localhost:8000` adresine gidebilirsin.

## GitHub Pages ile yayın

**[Canlı portföyü aç](https://cebrailbagatarhan.github.io/cebrail/)**

Portföy, `.github/workflows/portfolio-pages.yml` iş akışıyla GitHub Pages'e gönderilir. `main` dalındaki `docs/` dosyaları değiştiğinde yayın otomatik başlar; Actions ekranındaki **Publish portfolio** akışından elle de çalıştırılabilir.

İş akışı yalnızca `docs/` içindeki site dosyalarını paketler. GitHub'ın resmî Pages adımları mevcut yayın izinlerini ve kaynak dalı kurallarını uygular.

Yayının durumunu [GitHub Actions](https://github.com/cebrailbagatarhan/cebrail/actions/workflows/portfolio-pages.yml) ekranından takip edebilirsin. Yeni sürüm, **Deploy portfolio** adımı başarılı olduğunda yayındadır.

[GitHub'ın resmî yayın dokümanı](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## İçeriği düzenlemek

- `docs/index.html`: sayfa içeriği ve kartlar. Çeviriler `data-tr` / `data-en` alanlarında.
- `docs/styles.css`: renkler, düzen, mobil kırılımlar ve animasyonlar.
- `docs/app.js`: proje detayları, filtreler, dil tercihi ve gerçek deney metrikleri.
- `docs/favicon.svg`: site simgesi.

Yeni proje eklerken HTML kartını ve JavaScript içindeki `projects` kaydını birlikte güncelle. Kategori sonuç sayacı kartlardan hesaplanır. Araştırma sonuçlarının kapsam ve kaynak notlarını koru. Uçuş simülatörü ve nanochat projelerinin uyarlama olduğu belirtilmiştir.

## Doğrulama

`.github/workflows/portfolio-check.yml`, değişiklik isteklerinde Chromium ile filtreleri, dil kalıcılığını, proje penceresini, metrik geçişlerini, kopyalama işlemini, mobil menüyü ve iki dilde taşma durumunu kontrol eder. JavaScript kapalı durumu da ayrıca kontrol edilir. Ekran görüntüleri ve rapor workflow artefaktında saklanır.

Tarayıcı kontrolleri için Playwright **1.63.0** kullanılır; ziyaretçilere gönderilen sitede bağımlılık yoktur.

Son kontrol: Chromium'da 10 kontrol geçti. Türkçe ve İngilizce için 320, 390, 768 ve 1440 px genişlikler doğrulandı. Masaüstü, mobil ve tam sayfa ekran görüntüleri gerçek tarayıcı çıktılarıdır.

## Paylaşılabilir proje filtreleri

Proje kategorisini seçtiğinde adres çubuğuna `?category=ai`, `?category=nlp` veya `?category=apps` eklenir. Bu bağlantıyı paylaşan kişi aynı filtreyi açık görür. **Tümü** filtresi parametreyi kaldırır; tarayıcının geri/ileri tuşları da filtreyi geri yükler. Bilinmeyen kategori adları güvenle **Tümü** olarak değerlendirilir. JavaScript kapalıyken bütün proje kartları erişilebilir kalır.

## 3D katman (WebGL)

`docs/webgl.js`, `webgl/src/main.js` kaynağından üretilen isteğe bağlı three.js katmanıdır: açılışta dönen nokta dünyası (Natural Earth kara verisi, `npm run land` ile üretilir) ve deney panelindeki temsili kayıp yüzeyi. WebGL yoksa sayfa eski görselleriyle çalışır; "hareketi azalt" tercihinde tek bir sabit kare çizilir.

Yeniden üretmek için: `cd webgl && npm install && npm run build`
