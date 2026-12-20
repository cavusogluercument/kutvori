# Changelog

## 0.5.0 — 2026-12-20
- Local MediaPipe person-background removal and pretrained ESRGAN-Slim 2×/4× PNG super-resolution (bounded CPU inputs).
- Custom 1–8 step workflow builder, validation, ordered execution and SHA-256/ZIP output.
- Sequential in-memory queue with progress, cooperative cancellation and result downloads.
- Persistent language, appearance and history preferences.
- Windows/Linux/macOS CI bundle artifact upload; version bumped across npm and Tauri/Rust.
- 56 unit tests, 7 browser scenarios, 4 FFmpeg CLI smoke checks; 30 real Chromium screenshots.
- Real-photo segmentation quality, high-resolution AI processing, native WebView/IPC, signed installers and actual desktop builds remain unverified.

### Türkçe
- Yerel kişi segmentasyonu ile arka plan kaldırma ve 2×/4× AI çözünürlük artırma.
- Özel işlem zinciri oluşturucu, oturumluk sıralı işlem kuyruğu ve kalıcı tercihler.
- Üç platform için CI kurulum paketi yapıtı yükleme yapılandırması.
- 56 birim testi, 7 tarayıcı senaryosu, 4 FFmpeg CLI testi ve 30 gerçek ekran görüntüsü.
- Gerçek fotoğraf kalitesi, büyük görseller ve yerel masaüstü derlemesi henüz doğrulanmadı.

## 0.4.0 — 2026-12-20
- KTV1 authenticated file encryption and decryption.
- Batch copy rename with preview and ZIP output.
- Three preset workflows with SHA-256 manifests and ZIP output.
- Persistent light/dark theme and tool filter.
- Native media trim and audio bitrate controls; 120-second subprocess timeout.
- 51 unit tests, 4 browser scenarios, 4 direct FFmpeg CLI checks; 25 real screenshots.
- Native Rust/Tauri IPC and installer validation remain pending.

## 0.3.0 — 2026-12-20
- Offline English and Turkish OCR with locally packaged Tesseract worker, WASM and data.
- DOCX text extraction and selected XLSX worksheet CSV export.
- Lossless structural PDF optimization with no-growth safeguard.
- Image re-encoding for original EXIF/GPS removal; ZIP compression level and manifest report.
- 37 unit tests and 3 browser integration scenarios; 20 real screenshots.
- Desktop-native and installer validation remain pending.

## 0.2.0 — 2026-12-20
- PDF pages: extract, reorder, rotate and split into ZIP.
- Image converter: rotation, horizontal flip, grayscale, thumbnail previews.
- QR studio: generate PNG, read QR data, export decoded text.
- Local history: latest 50 operations; clearable; no filenames or contents.
- 25 unit tests and 2 browser integration scenarios.
- 13 actual application screenshots.
- Desktop-native build and FFmpeg validation still pending.

## 0.1.0
- Initial Tauri 2 / Rust / React / TypeScript workspace.
- Image conversion, PDF merge, ZIP creation, SHA-256, text transforms.
- FFmpeg native adapter (not yet validated), Turkish and English UI, CI.
