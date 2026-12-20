# Kutvori

**One tool. Every format.** · **Tek araç. Her format.**

An original, offline-first file utility workspace with a dark, mint-accented interface, designed for everyday conversions. Inspired by the general all-in-one utility concept of [Nashi](https://github.com/orkunisitmak/nashi-app), with independent source code and visual design.

Özgün, çevrimdışı öncelikli dosya işlem stüdyosu. Nashi'nin genel çok amaçlı araç yaklaşımından ilham alınmıştır; arayüz ve kaynak kod bağımsızdır.

## Modules / Modüller

| Module / Modül | Current scope / Mevcut kapsam |
|---|---|
| Image / Görsel | PNG, JPEG, WebP; downsize, quality, rotation, flip and grayscale / küçültme, kalite, döndürme, çevirme ve gri ton |
| PDF | Merge multiple PDFs in order / PDF birleştirme |
| PDF pages / PDF sayfaları | Extract, reorder, rotate, split into ZIP / seçim, sıralama, döndürme ve ZIP olarak ayırma |
| QR studio / QR stüdyosu | Generate PNG and read image QR data without following links / PNG oluşturma ve görsel QR okuma |
| History / Geçmiş | Last 50 operations without filenames or contents / dosya adı ve içerik olmadan son 50 işlem |
| Archive / Arşiv | ZIP creation, duplicate-name handling / ZIP oluşturma |
| File checksum / Dosya özeti | SHA-256 report / SHA-256 raporu |
| Text / Metin | JSON formatting, upper/lowercase, trimming / JSON biçimlendirme, harf dönüşümü ve boşluk temizleme |
| Media / Medya | Native FFmpeg adapter for MP3, WAV, MP4 and WebM; requires desktop runtime and FFmpeg / masaüstü ve FFmpeg gerektirir |

## Quick start / Hızlı başlangıç

Install Node.js 22+ and run:

```sh
npm ci
npm run dev
npm run build
npm test
```

The web preview runs at http://127.0.0.1:1420. All seven web-compatible processing modules run locally without a server-side conversion API. Media is explicitly disabled in the browser preview.

Tarayıcı önizlemesi aynı adreste çalışır. Yedi web uyumlu işlem modülü cihazda işlem yapar, sunucuya dosya göndermez. Medya modülü yalnızca masaüstü uygulamasında etkinleşir.

### Desktop / Masaüstü

Install Rust stable, the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) for your OS and FFmpeg on PATH (for media conversion).

Rust stable, işletim sistemine uygun Tauri önkoşulları ve medya için PATH üzerinde FFmpeg kurun.

```sh
npm run tauri -- dev
npm run tauri -- build
cargo test --manifest-path src-tauri/Cargo.toml
```

Desktop builds target Windows, Linux and macOS; installer compilation and native integration remain unverified locally. CI is configured for all three platforms. FFmpeg is not bundled.

Masaüstü paketleri Windows, Linux ve macOS hedeflidir; kurulum dosyaları ve yerel Rust entegrasyonu bu ortamda doğrulanmadı. Üç platform için CI yapılandırıldı. FFmpeg pakete dahil değildir.

## Test / Testler

```sh
npm test
npx playwright install chromium
npm run test:e2e
```

Unit tests cover PDF merge, real ZIP output, known SHA-256 vectors, filename handling and text transformations. Playwright validates downloadable outputs in the interface and captures screenshots.

Birim testleri gerçek PDF/ZIP çıktısını, SHA-256 doğrulamasını, dosya adlarını ve metin dönüşümünü kapsar. Playwright arayüzde çıktı dosyalarını doğrular ve ekran görüntüsü alır.

## Privacy & limits / Gizlilik ve sınırlar

Files are processed locally. PDF splitting supports up to 200 pages, selection up to 1,000 pages. Operation history stores date, tool ID, output count and size in local storage and can be cleared. QR reading never automatically navigates to decoded content. Current limit: 30 files and 64 MB total; image output limited to 40 megapixels. Image conversion uses browser canvas and may strip metadata; PDFs protected with passwords are not supported. FFmpeg subprocesses need further native testing, timeout handling and packaging before production release.

Dosyalar yerel işlenir. PDF bölme 200 sayfa, sayfa seçme 1.000 sayfa ile sınırlıdır. Yerel işlem geçmişinde araç, tarih, çıktı adedi ve boyutu tutulur; temizlenebilir. QR verileri otomatik açılmaz. Geçerli sınır toplam 64 MB ve 30 dosyadır; resim çıktısı 40 megapiksel ile sınırlıdır. Görsel meta verileri kaybolabilir. Parola korumalı PDF desteklenmez. FFmpeg için üretim öncesi ek yerel testler, zaman aşımı ve paketleme gerekir.

## Roadmap / Yol haritası

- [x] Bilingual interface / İki dilli arayüz
- [x] Seven local browser-compatible processing modules / Yedi yerel işlem modülü
- [x] Local operation history / Yerel işlem geçmişi
- [x] Tauri 2 native shell and media adapter / Masaüstü temel altyapısı
- [ ] Native validation, installation packages / Yerel doğrulama, kurulum paketleri
- [x] PDF extraction, reordering, rotation and splitting / PDF sayfa seçimi, sıralama, döndürme ve bölme
- [ ] PDF compression and Office conversions / PDF sıkıştırma, Office
- [x] QR generation and reading / QR oluşturma ve okuma
- [ ] OCR and automation / OCR ve otomasyon

## Status / Durum

Early development (0.2.0). Name preliminary web searches returned no exact results; formal trademark and domain registry clearance is pending. No third-party Nashi source code or visual assets were copied. Repository is private pending owner decisions on publishing and licensing.

Erken geliştirme (0.2.0). İsim ön web taramasında eşleşme bulunmadı; resmî marka ve alan adı kontrolü tamamlanmadı. Nashi kaynak kodu veya görsel varlıkları kopyalanmadı. Yayın ve lisans kararları sahibine bırakılmıştır.

## Real interface screenshots / Gerçek arayüz ekran görüntüleri

Captured by automated Chromium tests from the running frontend, not mockups. Media screenshot is a browser preview; native conversion has not been verified. / Çalışan arayüzden Chromium testiyle alınmıştır; tasarım maketi değildir. Medya ekranı tarayıcı önizlemesidir.

| | |
|---|---|
| ![Image converter](docs/screenshots/01-image.png) | ![PDF merge](docs/screenshots/02-pdf.png) |
| ![ZIP archive](docs/screenshots/03-archive.png) | ![SHA-256](docs/screenshots/04-checksum.png) |
| ![Text studio](docs/screenshots/05-text.png) | ![Media preview](docs/screenshots/06-media-preview.png) |
| ![Turkish interface](docs/screenshots/07-turkish.png) | ![Image rotation](docs/screenshots/08-image-rotate.png) |
| ![PDF extract](docs/screenshots/09-pdf-extract.png) | ![PDF split](docs/screenshots/10-pdf-split.png) |
| ![QR generate](docs/screenshots/11-qr-generate.png) | ![QR read](docs/screenshots/12-qr-read.png) |
| ![History](docs/screenshots/13-history.png) | |

**Local checks:** frontend build PASS; 25 unit tests PASS; 2 end-to-end scenarios PASS (real downloads, image rotation, PDF editing/splitting, QR round-trip, persisted history, media preview and Turkish UI). Native Rust build: not run; Rust toolchain unavailable.
