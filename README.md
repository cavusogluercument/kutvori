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
| Archive / Arşiv | ZIP creation, adjustable compression, manifest inspection / ZIP oluşturma, sıkıştırma seviyesi, içerik listeleme |
| File checksum / Dosya özeti | SHA-256 report / SHA-256 raporu |
| Text / Metin | JSON formatting, upper/lowercase, trimming / JSON biçimlendirme, harf dönüşümü ve boşluk temizleme |
| PDF optimizer / PDF optimizasyonu | Lossless structural rewrite; original retained if not smaller / yapısal yeniden yazım, küçülmezse özgün dosya |
| Image privacy / Görsel gizliliği | PNG re-encode without copying original EXIF/GPS / özgün EXIF/GPS aktarılmadan PNG |
| Office tools / Office araçları | DOCX to TXT; selected XLSX sheet to CSV / DOCX→TXT, seçilen XLSX sayfası→CSV |
| OCR studio / OCR stüdyosu | Offline Tesseract English and Turkish image text recognition / çevrimdışı Türkçe ve İngilizce OCR |
| Media / Medya | Native FFmpeg adapter for MP3, WAV, MP4 and WebM; requires desktop runtime and FFmpeg / masaüstü ve FFmpeg gerektirir |

## Quick start / Hızlı başlangıç

Install Node.js 22+ and run:

```sh
npm ci
npm run dev
npm run build
npm test
```

The web preview runs at http://127.0.0.1:1420. All eleven web-compatible processing modules run locally without a server-side conversion API. Media is explicitly disabled in the browser preview.

Tarayıcı önizlemesi aynı adreste çalışır. On bir web uyumlu işlem modülü cihazda işlem yapar, sunucuya dosya göndermez. Medya modülü yalnızca masaüstü uygulamasında etkinleşir.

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

## OCR resources / OCR kaynakları

Development and production builds copy Tesseract.js worker, WASM core and English/Turkish trained data from installed npm packages to local public assets using `scripts/prepare-ocr.mjs`. Runtime OCR uses these same-origin files rather than a CDN; installation of dependencies still requires network access. The assets are generated and not committed.

Geliştirme ve üretim derlemesi, kurulu npm paketlerinden OCR worker, WASM ve İngilizce/Türkçe dil verilerini yerel dosyalara kopyalar. Çalışma sırasında CDN kullanılmaz; bağımlılık kurulumu internet gerektirir. Oluşturulan OCR varlıkları repoya eklenmez.

## Privacy & limits / Gizlilik ve sınırlar

Files are processed locally. PDF optimization is structural and does not recompress images; rewriting can invalidate signatures, so do not use on signed PDFs. DOCX extraction loses layout and XLSX export uses cached formula results where available. Office and ZIP manifest operations cap declared uncompressed archive size at 128 MB and 5000 entries; XLSX export is limited to 10,000 rows, 100 columns and 500,000 cells. OCR accepts up to 16 megapixels per image; text accuracy is not guaranteed. Image privacy removes original metadata by re-encoding; visible information remains. PDF splitting supports up to 200 pages, selection up to 1,000 pages. Operation history stores date, tool ID, output count and size in local storage and can be cleared. QR reading never automatically navigates to decoded content. Current limit: 30 files and 64 MB total; image output limited to 40 megapixels. Image conversion uses browser canvas and may strip metadata; PDFs protected with passwords are not supported. FFmpeg subprocesses need further native testing, timeout handling and packaging before production release.

Dosyalar yerel işlenir. PDF optimizasyonu yapısaldır; görselleri yeniden sıkıştırmaz ve imzaları geçersiz kılabilir. İmzalı PDF üzerinde kullanmayın. DOCX metin aktarımı düzeni korumaz; XLSX varsa önbellekteki formül sonucunu aktarır. ZIP ve Office işlemlerinde beyan edilen açılmış boyut 128 MB ve 5000 girdi ile sınırlıdır. XLSX dışa aktarım sınırı 10.000 satır, 100 sütun ve 500.000 hücredir. OCR görsel başına 16 megapiksel ile sınırlıdır, doğruluk garanti değildir. Görsel gizliliği yeniden kodlama ile özgün metadatayı kaldırır; görünür bilgiler kalır. PDF bölme 200 sayfa, sayfa seçme 1.000 sayfa ile sınırlıdır. Yerel işlem geçmişinde araç, tarih, çıktı adedi ve boyutu tutulur; temizlenebilir. QR verileri otomatik açılmaz. Geçerli sınır toplam 64 MB ve 30 dosyadır; resim çıktısı 40 megapiksel ile sınırlıdır. Görsel meta verileri kaybolabilir. Parola korumalı PDF desteklenmez. FFmpeg için üretim öncesi ek yerel testler, zaman aşımı ve paketleme gerekir.

## Roadmap / Yol haritası

- [x] Bilingual interface / İki dilli arayüz
- [x] Eleven local browser-compatible processing modules / On bir yerel işlem modülü
- [x] Local operation history / Yerel işlem geçmişi
- [x] Tauri 2 native shell and media adapter / Masaüstü temel altyapısı
- [ ] Native validation, installation packages / Yerel doğrulama, kurulum paketleri
- [x] PDF extraction, reordering, rotation and splitting / PDF sayfa seçimi, sıralama, döndürme ve bölme
- [x] Lossless structural PDF optimization / Kayıpsız yapısal PDF optimizasyonu
- [x] DOCX to TXT, XLSX to CSV / DOCX metin, XLSX CSV
- [ ] Raster PDF compression and full-layout Office conversion / Görsel tabanlı PDF sıkıştırma ve biçimi koruyan Office dönüşümü
- [x] QR generation and reading / QR oluşturma ve okuma
- [x] Offline OCR (English and Turkish) / Çevrimdışı İngilizce ve Türkçe OCR
- [x] Metadata-safe image re-encoding and ZIP manifest / Metadata aktarılmadan görsel kodlama ve ZIP listeleme
- [ ] Automation / Otomasyon

## Status / Durum

Early development (0.3.0). Name preliminary web searches returned no exact results; formal trademark and domain registry clearance is pending. No third-party Nashi source code or visual assets were copied. Repository is private pending owner decisions on publishing and licensing.

Erken geliştirme (0.3.0). İsim ön web taramasında eşleşme bulunmadı; resmî marka ve alan adı kontrolü tamamlanmadı. Nashi kaynak kodu veya görsel varlıkları kopyalanmadı. Yayın ve lisans kararları sahibine bırakılmıştır.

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
| ![History](docs/screenshots/13-history.png) | ![PDF optimize](docs/screenshots/14-pdf-optimize.png) |
| ![Image privacy](docs/screenshots/15-metadata.png) | ![DOCX extract](docs/screenshots/16-docx.png) |
| ![XLSX CSV](docs/screenshots/17-xlsx.png) | ![Archive manifest](docs/screenshots/18-archive-inspect.png) |
| ![English OCR](docs/screenshots/19-ocr.png) | ![Turkish OCR](docs/screenshots/20-ocr-turkish.png) |

**Local checks:** frontend build PASS; 37 unit tests PASS; 3 end-to-end scenarios PASS (real downloads, PDF edits/optimization, QR round-trip, persisted history, metadata-safe PNG, Office exports, ZIP manifest, English and Turkish OCR without remote requests). Native Rust build: not run; Rust toolchain unavailable.
