# AI Prompts Log

Catatan prompt penting dan hasil verifikasi selama pengembangan project Mini Helpdesk Ticketing System.

## Fase 0 — Monorepo & Dokumen Dasar
- Prompt: Buat struktur monorepo (apps/backend, apps/web, apps/mobile, packages/shared, docs) beserta docs/BRIEF.md, docs/PRD.md, docs/FLOW.md.
- Hasil: Struktur folder dan tiga dokumen spesifikasi tersimpan di `docs/`. Push ke branch `dev` (commit ff5789f).

## Fase 1 — Backend, Database & Auth
- Prompt: Implementasi skema SQLite (`users`, `files`, `tickets`, `messages`), autentikasi register/login dengan bcrypt + JWT, endpoint upload file, dan endpoint tiket/pesan dengan triage.
- Hasil: Semua endpoint berfungsi teruji via `curl` (register, login, upload, buat tiket, daftar tiket, detail tiket, ubah status admin, tambah pesan). Push ke `dev` (commit b578998).
- Verifikasi: `import main` bersih tanpa syntax/import error.

## Fase 2 — Design System & Shared Tokens
- Prompt: Buat `packages/shared/tokens.ts` (colors, typography, spacing, radius) dan 3 komponen (Button, Input, Card) yang mengonsumsi token.
- Hasil: Token dan komponen dapat diimpor dari web dan mobile. TypeScript `tsc --noEmit` lulus. Push ke `dev` (commit 6bec1d5).

## Fase 3 — AI Triage & Fallback Lokal
- Prompt: Buat `triage_ticket(description)` dengan output JSON strict `{category, priority, draft_reply}`, validasi enum, fallback rule-based saat `LLM_API_KEY` kosong, dan guardrail ke DEFAULT_TRIAGE saat respons LLM tidak valid/kosong/timeout.
- Hasil: Rule-based fallback bekerja untuk Billing/Teknis/Akun/Umum. Guardrail mengembalikan DEFAULT_TRIAGE untuk respons LLM invalid/kosong.
- Verifikasi: 8 unit test di `apps/backend/tests/test_triage.py` lulus. Push ke `dev` (commit 491d150).

## Fase 4 — Web Admin Dashboard
- Prompt: Buat Next.js App Router dengan halaman login, daftar tiket (filter status), dan detail tiket (panel AI, ubah status, thread pesan).
- Hasil: `npm run build` berhasil. Halaman /login, /tickets, /tickets/[id] terimplementasikan dengan loading/error/empty state.
- Verifikasi: Build Next.js sukses (commit 86c7fed).

## Fase 5 — Mobile User App
- Prompt: Buat Expo/React Native dengan layar login/register, daftar tiket, buat tiket dengan lampiran, dan detail tiket dengan balasan.
- Hasil: Semua layar menghubungkan API backend. TypeScript `tsc --noEmit` lulus. Push ke `dev` (commit eb2a49b).

## Fase 6 — Integrasi, Security Review & Dokumentasi
- Prompt: Verifikasi alur end-to-end, security review, lengkapi README, dan catatan prompt.
- Temuan keamanan (path traversal upload): Nama file asli digunakan langsung dalam penyimpanan (`timestamp_namafile`), yang berpotensi path traversal jika nama file mengandung `../`.
- Perbaikan: Nama file disaring dengan `os.path.basename()` sebelum disimpan di `apps/backend/upload.py`.
- Verifikasi: Alur end-to-end mobile submit → backend triage → web admin ubah status & balas → mobile lihat balasan berhasil teruji via `curl`. Upload path traversal ditolak (400).
- README.md dan dokumentasi diupdate.
