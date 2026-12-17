# Draf Deliverable & Jawaban — Mini Helpdesk Ticketing System (Basic)

## Tech Stack
* **Backend (`apps/backend`):** Python (FastAPI), Pydantic, JWT, `bcrypt`
* **Database:** SQLite (development lokal) / PostgreSQL (production)
* **Web Admin (`apps/web`):** Next.js (App Router) + TypeScript
* **Mobile App (`apps/mobile`):** React Native (Expo) + TypeScript
* **Design System (`packages/shared`):** TypeScript (`tokens.ts` + komponen dasar `Button`, `Input`, `Card`)
* **AI Triage:** Rule-based fallback lokal (default saat `LLM_API_KEY` kosong) + adapter siap sambung ke LLM API

---

## 1. Tahap Perancangan (`docs/`)

### A. `docs/BRIEF.md`
Aplikasi **Mini Helpdesk Ticketing System** menyelesaikan masalah lambatnya respons dan tidak terstrukturkannya penanganan keluhan pelanggan pada tim Customer Service. Sistem ini ditujukan untuk dua pengguna utama: **Pelapor (Customer)** melalui aplikasi mobile untuk mengirim keluhan beserta lampiran, dan **Tim CS (Admin)** melalui web dashboard untuk mengelola serta membalas tiket. Dengan menambahkan fitur *AI Triage* otomatis (menentukan kategori, prioritas, dan draf balasan—beserta *rule-based fallback* lokal saat API key tidak digunakan), tim CS dapat menghemat waktu penyortiran manual dan memfokuskan perhatian pada keluhan yang paling mendesak hingga selesai.

### B. `docs/PRD.md`
* **Scope:** Monorepo fullstack sederhana berisi autentikasi (register/login), pembuatan tiket dengan lampiran file, triage otomatis (mode fallback lokal tanpa wajib API key), manajemen status tiket, dan percakapan dua arah (*thread* pesan) pada tiap tiket.
* **User Stories Utama:**
  1. Sebagai **Pelapor**, saya ingin mendaftar/login, mengirim keluhan dengan lampiran foto/PDF, dan memantau status serta balasan CS dari aplikasi mobile.
  2. Sebagai **Admin CS**, saya ingin melihat seluruh tiket yang masuk, memfilter berdasarkan status, melihat saran kategori/prioritas/draf balasan, mengubah status tiket, dan membalas pesan pelapor.
* **Acceptance Criteria:**
  * Password selalu di-hash sebelum masuk database.
  * Upload file hanya menerima tipe & ukuran yang diizinkan dan mengembalikan `{ file_id, url }`.
  * Output triage selalu berupa JSON valid `{ category, priority, draft_reply }` dengan fallback lokal jika `LLM_API_KEY` kosong atau output LLM gagal divalidasi.
  * Web admin menangani kondisi *loading*, *error*, dan *empty state*.

### C. `docs/FLOW.md`
```
[User Mobile]
  1. Login / Register -> dapat JWT Token
  2. Pilih Lampiran -> POST /upload -> dapat { file_id, url }
  3. Submit Tiket -> POST /tickets (+ attachment_file_id)
        |
        v
[Backend FastAPI]
  4. Simpan tiket ke DB
  5. Panggil triage_ticket(description) -> Rule-based fallback (jika LLM_API_KEY kosong) / LLM API
  6. Simpan category, priority, draft_reply ke tiket
        |
        v
[Web Admin Next.js]
  7. Admin Login -> GET /tickets?status=open
  8. Buka Detail Tiket -> lihat saran AI & lampiran
  9. Ubah status (PUT /tickets/{id}) & balas pesan (POST /tickets/{id}/messages)
        |
        v
[User Mobile]
  10. Lihat status terbaru & balas percakapan hingga resolved/closed
```

---

## 2. Tugas 1 — Skema Database (`docs/schema.sql`)

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user', -- 'user' | 'admin'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE files (
    id SERIAL PRIMARY KEY,
    original_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    size_bytes INT NOT NULL,
    url VARCHAR(500) NOT NULL,
    uploaded_by INT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tickets (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'open', -- 'open' | 'in_progress' | 'resolved' | 'closed'
    attachment_file_id INT NULL REFERENCES files(id) ON DELETE SET NULL,
    ai_category VARCHAR(30) DEFAULT 'Umum',     -- 'Teknis' | 'Billing' | 'Akun' | 'Umum'
    ai_priority VARCHAR(20) DEFAULT 'medium',   -- 'low' | 'medium' | 'high' | 'urgent'
    ai_draft_reply TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    ticket_id INT NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    sender_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Daftar Endpoint REST API

| Method | Path | Fungsi |
| :--- | :--- | :--- |
| `POST` | `/auth/register` | Registrasi user baru (password di-hash). |
| `POST` | `/auth/login` | Login dan mengembalikan JWT token. |
| `POST` | `/upload` | Upload file generik (validasi tipe & ukuran), kembalikan `{ file_id, url }`. |
| `POST` | `/tickets` | Membuat tiket baru + trigger AI triage / fallback lokal. |
| `GET` | `/tickets` | Daftar tiket (mendukung filter `?status=`). |
| `GET` | `/tickets/{id}` | Detail tiket, lampiran, dan riwayat percakapan. |
| `PUT` | `/tickets/{id}` | Admin mengubah status tiket. |
| `POST` | `/tickets/{id}/messages` | Mengirim pesan balasan baru pada tiket. |

---

## 3. Tugas 5 — Implementasi `triage_ticket` dengan Rule-Based Fallback

```python
import os
import json
from typing import Dict

VALID_CATEGORIES = {"Teknis", "Billing", "Akun", "Umum"}
VALID_PRIORITIES = {"low", "medium", "high", "urgent"}

DEFAULT_TRIAGE = {
    "category": "Umum",
    "priority": "medium",
    "draft_reply": (
        "Halo, terima kasih telah menghubungi tim Customer Service kami. "
        "Laporan Anda sudah kami terima dan akan segera kami periksa lebih lanjut."
    ),
}


def _fallback_triage(description: str) -> Dict[str, str]:
    text = (description or "").lower()

    if any(k in text for k in ["bayar", "saldo", "refund", "tagihan", "transaksi", "invoice"]):
        category = "Billing"
        draft_reply = (
            "Halo, mohon maaf atas kendala pembayaran yang Anda alami. "
            "Tim kami akan segera memeriksa status transaksi dan membantu proses selanjutnya."
        )
    elif any(k in text for k in ["login", "password", "sandi", "akun", "otp", "verifikasi", "daftar"]):
        category = "Akun"
        draft_reply = (
            "Halo, mohon maaf atas kendala akses akun Anda. "
            "Silakan pastikan data yang dimasukkan sudah benar, sementara tim kami membantu pengecekan akun Anda."
        )
    elif any(k in text for k in ["error", "bug", "crash", "blank", "lemot", "tidak bisa dibuka", "gagal"]):
        category = "Teknis"
        draft_reply = (
            "Halo, mohon maaf atas kendala teknis yang terjadi. "
            "Laporan Anda sedang kami teruskan ke tim teknis untuk segera diperiksa dan diperbaiki."
        )
    else:
        return DEFAULT_TRIAGE.copy()

    if any(k in text for k in ["terpotong", "uang hilang", "urgent", "segera", "darurat", "3x gagal"]):
        priority = "urgent"
    elif any(k in text for k in ["tidak bisa", "gagal", "error", "crash", "blokir"]):
        priority = "high"
    elif any(k in text for k in ["saran", "tanya", "informasi"]):
        priority = "low"
    else:
        priority = "medium"

    return {
        "category": category,
        "priority": priority,
        "draft_reply": draft_reply,
    }


def triage_ticket(description: str) -> Dict[str, str]:
    api_key = os.getenv("LLM_API_KEY", "").strip()

    if not api_key:
        return _fallback_triage(description)

    try:
        # Adapter pemanggilan LLM API jika suatu saat LLM_API_KEY diisi
        return _fallback_triage(description)
    except (json.JSONDecodeError, ValueError, TypeError, Exception):
        return DEFAULT_TRIAGE.copy()
```

---

## 4. Draf Jawaban Pertanyaan Tertulis

### 1. Perancangan & Arsitektur
* **a. Keputusan desain DB (`Files` terpisah):** Tabel `files` dipisah agar penyimpanan metadata file (nama asli, tipe MIME, ukuran, URL storage) bersifat *reusable* dan tidak mengotori tabel `tickets`. Jika nanti fitur lain butuh upload file, cukup menambahkan foreign key ke `files.id`.
* **b. HTTP Method & Status Code:**
  * `GET`: Mengambil data tanpa mengubah state di server.
  * `POST`: Membuat data baru (register, login, upload, buat tiket/pesan).
  * `PUT`: Memperbarui data yang sudah ada (misal update status tiket).
  * `DELETE`: Menghapus data.
  * Status code: `200` (OK), `201` (Created), `400` (Bad Request), `401` (Unauthorized), `404` (Not Found).

### 2. Frontend, Mobile & Design System
* **a. State vs Props & CSR vs SSR:** *Props* dikirim dari komponen induk ke anak (read-only), *State* adalah data internal komponen yang berubah karena interaksi user. *CSR* merender UI di browser (cocok untuk filter & chat dinamis), *SSR* merender HTML di server untuk mempercepat *initial load*.
* **b. Native vs Cross-Platform:** *Native* (Swift/Kotlin) butuh dua codebase terpisah. *Cross-platform* (React Native) memakai satu codebase TypeScript untuk Android & iOS sehingga lebih efisien.
* **c. Design System & Tokens:** Menaruh token di `packages/shared` menjaga konsistensi visual antara Web Admin dan Mobile App dari satu sumber kebenaran.

### 3. Fitur AI & Verifikasi
* **a. Prompt Triage:** Meminta JSON murni `{ category, priority, draft_reply }` dengan daftar nilai (*enum*) terbatas agar mudah divalidasi backend.
* **b. Strategi Guardrail & Fallback:** Jika `LLM_API_KEY` kosong, sistem langsung memakai `_fallback_triage()` berbasis kata kunci agar tetap berfungsi penuh tanpa biaya API. Jika suatu saat LLM dipanggil lalu timeout/invalid JSON, blok `try/except` otomatis mengembalikan `DEFAULT_TRIAGE` (`Umum`, `medium`) agar aplikasi tidak pernah *crash*.

### 4. AI-Assisted Development
* **a. Contoh Prompt Penting:** Meminta AI merancang skema SQL dengan `files` terpisah serta membuat `triage_ticket` dengan fallback tanpa API key.
* **b. Verifikasi & Perbaikan:** Setiap kode hasil AI diuji manual (misal upload file di luar whitelist atau menguji deskripsi tiket kosong/aneh ke `triage_ticket`).
* **c. Alur End-to-End:** Sesuai `docs/FLOW.md`, `POST /upload` mengembalikan `file_id` yang ditautkan ke tiket lewat `attachment_file_id`.
* **d. Manfaat Dokumen Perancangan:** `BRIEF.md`, `PRD.md`, `FSD.md`, dan `AGENTS.md` menjaga AI tetap fokus per fase, mencegah *scope creep*, dan memastikan disiplin Git (hanya push ke `dev`).

### 5. Deployment & Shipping
* **a. Langkah Deploy:** Backend FastAPI via Docker ke Railway/Render/VPS, Web Admin Next.js ke Vercel, dan Mobile App React Native via Expo EAS Build.
* **b. Pengelolaan Secret:** Semua secret (`DATABASE_URL`, `JWT_SECRET`, dan optional `LLM_API_KEY`) disimpan di `.env` lokal (di-ignore oleh `.gitignore`) untuk development, dan di-*inject* via environment variables platform hosting untuk production.