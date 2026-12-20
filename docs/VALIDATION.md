# Validation — v0.3.0

Local validation: 20 December 2026.

| Check | Outcome |
|---|---|
| TypeScript + Vite production build | PASS |
| Vitest unit tests | 37/37 |
| Playwright Chromium scenarios | 3/3 |
| PDF structural optimization | Valid PDF, no size growth |
| Image privacy | Source JPEG APP1 EXIF marker absent in output PNG |
| DOCX | Real package extracted expected text |
| XLSX | Actual workbook exported expected CSV rows |
| ZIP inspection | Manifest contains real entry name and size |
| OCR | English and Turkish text recognized from generated test images |
| OCR/network | No remote requests in document integration scenario |
| Native Rust / Tauri installer | Not run, Rust unavailable |
| FFmpeg native adapter | Not verified |

Build note: ExcelJS is dynamically imported but its generated vendor chunk exceeds Vite's 500 kB advisory threshold. OCR assets add approximately 25 MB to built app. Dependencies and security need further review before public release. Test images and Office fixtures are synthetic, not user files.
