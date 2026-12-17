# AGENTS.md — Rules for AI Coding Assistant

Ikuti seluruh aturan di bawah ini tanpa pengecualian saat membantu mengerjakan project **Mini Helpdesk Ticketing System**.

## 1. Workflow & Git Rules (WAJIB)
- **Kerjakan FSD per fase:** Baca `docs/FSD.md` dan selesaikan **satu fase penuh** sebelum lanjut ke fase berikutnya.
- **Branch Rule (STRICT):**
  - **DILARANG KERAS** melakukan commit atau push langsung ke branch `main`.
  - Selalu bekerja dan push **HANYA ke branch `dev`**.
  - Sebelum mulai mengedit, pastikan branch aktif adalah `dev` (`git checkout dev` atau buat dari `main` jika belum ada).
- **Commit per fase:** Setelah satu fase selesai dan diverifikasi, lakukan commit dengan pesan singkat dan jelas:
  - Contoh: `feat(fase-1): implement auth, upload, and ticket endpoints`
  - Lalu jalankan `git push origin dev`.

## 2. Anti-Slop & Code Simplicity Rules
- **Make it simple (KISS & YAGNI):** Tulis kode paling sederhana yang memenuhi kebutuhan di `docs/FSD.md`. Jangan membuat abstraksi berlebihan, design pattern rumit, atau fitur yang tidak diminta.
- **No fluff / no filler:** Langsung ke inti. Jangan menulis komentar panjang yang hanya mengulang apa yang sudah jelas dari nama fungsi/variabel.
- **No fake completeness / No paid API requirement:** Project ini **tidak menggunakan `LLM_API_KEY` berbayar**. Gunakan mode *rule-based fallback* saat `LLM_API_KEY` kosong. Jangan hardcode API key atau secret apa pun.
- **Minimal dependencies:** Jangan menginstall library baru kecuali benar-benar diperlukan.
- **Edit narrowly:** Saat memperbaiki bug atau menambah fitur, hanya ubah file yang relevan. Jangan melakukan refactor massal yang tidak diminta.

## 3. Coding Standards
- **Backend (Python/FastAPI):** Gunakan Pydantic untuk validasi input, parameterized query/ORM untuk mencegah SQL injection, dan hash password dengan `bcrypt`.
- **Frontend/Mobile (TS/JS):** Gunakan design tokens dari `packages/shared`. Selalu tangani `loading`, `error`, dan `empty` state.
- **AI Triage:** Selalu bungkus pemanggilan LLM dengan `try/except`, validasi enum (`category`, `priority`), dan gunakan `_fallback_triage()` jika `LLM_API_KEY` kosong.

## 4. Verification Before Pushing
Sebelum push ke `dev`, agent wajib:
1. Memastikan tidak ada syntax error atau import yang rusak.
2. Memastikan tidak ada `.env`, API key, atau file kredensial yang ikut ter-stage (`git status` & `git diff`).
3. Melaporkan secara singkat file apa saja yang diubah dan hasil verifikasinya.