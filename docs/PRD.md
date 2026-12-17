# PRD

## Scope
Sistem mini helpdesk ticketing dengan autentikasi, pembuatan tiket, lampiran file, triage AI otomatis, dashboard admin web, dan aplikasi mobile pelapor.

## User Stories
1. Sebagai pelapor, saya dapat mendaftar dan login agar dapat membuat tiket.
2. Sebagai pelapor, saya dapat membuat tiket dengan judul, deskripsi, dan lampiran opsional.
3. Sebagai pelapor, saya dapat melihat daftar tiket saya dengan badge status dan membalas percakapan.
4. Sebagai admin CS, saya dapat login dan melihat semua tiket dengan filter status.
5. Sebagai admin CS, saya dapat melihat detail tiket, saran triage AI, dan mengubah status tiket.
6. Sebagai admin CS, saya dapat membalas pesan dalam thread tiket.

## Daftar Fitur
- Autentikasi (register, login, JWT, bcrypt)
- CRUD tiket dan pesan
- Upload file lampiran (.jpg, .png, .pdf, maks 5 MB)
- Triage AI dengan rule-based fallback (tanpa LLM_API_KEY)
- Filter tiket berdasarkan status (admin)
- Dashboard web admin (Next.js)
- Aplikasi mobile pelapor (React Native / Expo)

## Acceptance Criteria
- Endpoint backend dapat diuji via Swagger `/docs` atau `curl`.
- Web admin build berhasil dan alur admin berjalan.
- Mobile semua screen terhubung ke API tanpa crash.
- Triage fallback bekerja untuk kategori Billing, Teknis, Akun, Umum.
- Tidak ada hardcode API key / secret.
