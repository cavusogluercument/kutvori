# Validation — v0.4.0

Local validation: 20 December 2026.

| Check | Outcome |
|---|---|
| TypeScript + Vite production build | PASS |
| Vitest unit tests | 51/51 |
| Playwright Chromium scenarios | 4/4 |
| PDF structural optimization | Valid PDF, no size growth |
| Image privacy | Source JPEG APP1 EXIF marker absent in output PNG |
| DOCX | Real package extracted expected text |
| XLSX | Actual workbook exported expected CSV rows |
| ZIP inspection | Manifest contains real entry name and size |
| OCR | English and Turkish text recognized from generated test images |
| OCR/network | No remote requests in document integration scenario |
| Encryption | Round-trip, wrong password, modified ciphertext/header, random salt/IV |
| Rename | ZIP content, duplicates, reserved names and extension preservation |
| Presets | PDF merge, integrity manifest and ZIP |
| Theme | Persistence, toggle and tool search |
| FFmpeg CLI | MP3, WAV, MP4, WebM direct synthetic fixture trim checks PASS |
| Native Rust / Tauri installer | Not run, Rust unavailable |
| FFmpeg native adapter | IPC/Rust wrapper not verified; direct CLI validated |

Build note: ExcelJS is dynamically imported but its generated vendor chunk exceeds Vite's 500 kB advisory threshold. OCR assets add approximately 25 MB to built app. Dependencies and security need further review before public release. Test images and Office fixtures are synthetic, not user files.

Crypto implementation has not been independently audited; workflow testing does not establish production security. Native FFmpeg log and timeout handling are source only until Rust compilation and runtime tests.
