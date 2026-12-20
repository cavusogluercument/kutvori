# Security notes (development preview)

Kutvori processes files locally and does not upload them to a conversion service. Neither encryption passwords nor file contents are stored in history. History only records operation type, timestamp, count, and total output size.

KTV1 v1 binary structure:
- 4 bytes: ASCII KTV1, version marker
- 16 bytes: random salt for PBKDF2-HMAC-SHA-256 (600,000 iterations)
- 12 bytes: random AES-GCM IV
- remaining bytes: AES-256-GCM ciphertext and 16-byte authentication tag

The entire 32-byte header is authenticated as AAD. Password-based security depends on password entropy. Original filenames are not hidden. Password loss is permanent. This project has not undergone an independent security audit, and is not yet recommended for critical secrets or valuable sole copies. Keep backups and use established audited tools for high-stakes data. The current runtime accepts local documents and media that may be malformed; resource limits are mitigations, not a complete sandbox.

Native FFmpeg source limits file sizes and restricts formats/protocols, with a subprocess timeout. Rust/IPC testing remains pending. Do not regard native media as production validated.
