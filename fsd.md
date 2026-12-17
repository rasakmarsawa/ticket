# Functional Specification Document (FSD)
**Project:** Mini Helpdesk Ticketing System (AI-Native Fullstack Monorepo)
**Tech Stack:**
- Backend: Python (FastAPI) + Pydantic + JWT + bcrypt
- Database: SQLite (dev) / PostgreSQL (prod)
- Web Admin: Next.js (App Router) + TypeScript
- Mobile App: React Native (Expo) + TypeScript
- Shared Package: TypeScript (`packages/shared`)
- AI Triage: Rule-based local fallback (default jika `LLM_API_KEY` kosong) + optional LLM API adapter

> **Catatan untuk AI Agent:** Kerjakan dokumen ini secara berurutan **per fase**. Jangan melompat ke fase berikutnya sebelum fase saat ini selesai, terverifikasi, dan di-push ke branch `dev`.

---

## Fase 0: Perancangan & Setup Monorepo
**Target:** Struktur folder monorepo dan dokumen spesifikasi dasar siap.
- [ ] Inisialisasi struktur monorepo:
  - `apps/backend` (FastAPI)
  - `apps/web` (Next.js App Router)
  - `apps/mobile` (React Native / Expo)
  - `packages/shared` (Design tokens & shared components)
  - `docs/` (Dokumentasi)
- [ ] Buat `docs/BRIEF.md` (masalah, target user, dan tujuan dalam 1 paragraf).
- [ ] Buat `docs/PRD.md` (scope, user stories, daftar fitur, acceptance criteria).
- [ ] Buat `docs/FLOW.md` (alur user & sistem dalam format Mermaid/teks).
- [ ] **Done Criteria:** Semua file `docs/` terisi dan struktur folder rapi. Push ke `dev`.

---

## Fase 1: Backend, Database & Auth (`apps/backend`)
**Target:** Database terdefinisi, autentikasi berjalan, upload file & pembuatan tiket berfungsi.
- [ ] Simpan skema database di `docs/schema.sql` (`users`, `files`, `tickets`, `messages`).
  - `files` disimpan di tabel terpisah dan direferensikan oleh `tickets.attachment_file_id` (nullable FK).
- [ ] Implementasikan autentikasi:
  - `POST /auth/register`: Hash password dengan `bcrypt`/`passlib`, simpan user, kembalikan info user (tanpa password).
  - `POST /auth/login`: Verifikasi password, kembalikan JWT access token.
- [ ] Implementasikan endpoint file upload:
  - `POST /upload`: Validasi tipe file (`.jpg`, `.png`, `.pdf`) dan ukuran maks (5 MB). Simpan metadata ke tabel `files`, kembalikan `{ file_id, url }`.
- [ ] Implementasikan endpoint tiket & pesan:
  - `POST /tickets`: Auth required. Validasi input, simpan tiket (beserta optional `attachment_file_id`), panggil `triage_ticket(description)`, kembalikan response tiket.
  - `GET /tickets`: Auth required. Admin melihat semua tiket (support filter `?status=`), user hanya melihat tiket miliknya.
  - `GET /tickets/{id}`: Detail tiket + informasi lampiran + riwayat `messages`.
  - `PUT /tickets/{id}`: Admin only. Ubah status tiket (`open`, `in_progress`, `resolved`, `closed`).
  - `POST /tickets/{id}/messages`: Auth required. Tambah pesan balasan di percakapan tiket.
- [ ] **Done Criteria:** Endpoint dapat diuji via Swagger (`/docs`) atau `curl`. Push ke `dev`.

---

## Fase 2: Design System & Shared Tokens (`packages/shared`)
**Target:** Satu sumber kebenaran (*single source of truth*) untuk UI web dan mobile.
- [ ] Definisikan `packages/shared/tokens.ts` berisi:
  - `colors` (primary, secondary, background, surface, text, border, status badges)
  - `typography` (fontSize, fontWeight, lineHeight)
  - `spacing` (xs, sm, md, lg, xl)
  - `radius` (sm, md, lg, full)
- [ ] Buat 3 komponen dasar yang mengonsumsi token: `Button`, `Input`, `Card`.
- [ ] **Done Criteria:** Token dan komponen dapat di-import dari `apps/web` dan `apps/mobile` tanpa error. Push ke `dev`.

---

## Fase 3: Fitur AI Triage & Fallback Lokal (`apps/backend/services/triage.py`)
**Target:** Triage otomatis yang berjalan penuh tanpa wajib `LLM_API_KEY` dan tidak crash.
- [ ] Buat fungsi `triage_ticket(description: str) -> dict`.
- [ ] Output JSON ketat: `{ "category": "...", "priority": "...", "draft_reply": "..." }`.
- [ ] Batasi nilai valid:
  - `category`: `Teknis` | `Billing` | `Akun` | `Umum`
  - `priority`: `low` | `medium` | `high` | `urgent`
- [ ] **Mode Tanpa Key (Default):** Jika `LLM_API_KEY` kosong di `.env`, otomatis gunakan `_fallback_triage(description)` berbasis kata kunci (*rule-based*).
- [ ] **Guardrail:** Jika respons LLM kosong, bukan JSON valid, timeout, atau nilai di luar daftar, otomatis fallback ke `DEFAULT_TRIAGE` (`category: "Umum"`, `priority: "medium"`).
- [ ] **Done Criteria:** Unit test sederhana untuk input Billing/Teknis/Akun/Umum dan skenario fallback lulus. Push ke `dev`.

---

## Fase 4: Web Admin Dashboard (`apps/web`)
**Target:** Tim CS dapat login, memfilter tiket, melihat saran AI, mengubah status, dan membalas pesan.
- [ ] Halaman `/login`: Form login memanggil `POST /auth/login`, simpan token di cookie/localStorage.
- [ ] Halaman `/tickets`: Panggil `GET /tickets`, tampilkan daftar/tabel tiket dengan filter berdasarkan status (`all`, `open`, `in_progress`, `resolved`, `closed`).
- [ ] Halaman `/tickets/[id]`:
  - Tampilkan detail keluhan & link lampiran (jika ada).
  - Tampilkan panel saran AI (`category`, `priority`, `draft_reply`).
  - Dropdown/tombol untuk mengubah status tiket (`PUT /tickets/{id}`).
  - Thread percakapan (`messages`) dan form kirim balasan (`POST /tickets/{id}/messages`).
- [ ] Tangani kondisi UI: **Loading state**, **Error state**, dan **Empty state**.
- [ ] **Done Criteria:** Build Next.js sukses dan alur admin berjalan. Push ke `dev`.

---

## Fase 5: Mobile User App (`apps/mobile`)
**Target:** Pelapor dapat login/register, membuat tiket dengan lampiran, memantau status, dan membalas pesan.
- [ ] Screen **Login / Register**: Memanggil `POST /auth/login` dan `POST /auth/register`.
- [ ] Screen **Daftar Tiket**: Menampilkan tiket milik pengguna beserta badge status.
- [ ] Screen **Buat Tiket**: Input judul, deskripsi, tombol pilih & upload file ke `POST /upload` (dapat `file_id`), lalu submit ke `POST /tickets` dengan `attachment_file_id`.
- [ ] Screen **Detail Tiket**: Menampilkan detail keluhan, status, thread percakapan dengan admin, dan input kirim balasan baru.
- [ ] **Done Criteria:** Semua screen terhubung ke API backend tanpa crash. Push ke `dev`.

---

## Fase 6: Integrasi, Security Review & Dokumentasi
**Target:** Alur end-to-end terverifikasi dan siap dikumpulkan.
- [ ] Verifikasi alur end-to-end: Mobile submit tiket → Backend simpan & triage fallback → Web Admin lihat, ubah status & balas → Mobile lihat balasan.
- [ ] Lakukan security review berbantuan AI (cek SQL injection, upload file tanpa validasi, endpoint tanpa auth, password plain-text, secret ter-hardcode). Perbaiki minimal 1 temuan nyata.
- [ ] Lengkapi `README.md` (struktur monorepo, tech stack, cara menjalankan tiap app, `.env.example` dengan `LLM_API_KEY=` kosong untuk mode fallback lokal).
- [ ] Dokumentasikan prompt penting & hasil verifikasi di `docs/AI_PROMPTS_LOG.md`.
- [ ] Simpan screenshot UI web admin & mobile di `docs/screenshots/`.
- [ ] **Done Criteria:** Semua perubahan ter-commit dan ter-push ke branch `dev`.