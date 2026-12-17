# Mini Helpdesk Ticketing System

AI-native fullstack monorepo untuk sistem tiket helpdesk sederhana.

## Tech Stack
- Backend: Python (FastAPI) + Pydantic + JWT + bcrypt, SQLite (dev)
- Web Admin: Next.js (App Router) + TypeScript
- Mobile: React Native (Expo) + TypeScript
- Shared: TypeScript (`packages/shared`) — design tokens & komponen dasar
- AI Triage: rule-based lokal (default saat `LLM_API_KEY` kosong) + opsi adapter LLM

## Struktur Monorepo
```
apps/backend     FastAPI + SQLite (auth, upload, tiket, pesan, triage)
apps/web         Next.js App Router (dashboard admin CS)
apps/mobile      Expo / React Native (aplikasi pelapor)
packages/shared  Design tokens & komponen Button, Input, Card
docs             BRIEF, PRD, FLOW, schema.sql, AI_PROMPTS_LOG, screenshots
```

## Cara Menjalankan

### Backend (`apps/backend`)
```bash
cd apps/backend
python3 -m venv .venv   # atau gunakan environment lain
. .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python3 main.py   # atau: uvicorn main:app --reload
```
Berjalan di `http://localhost:8000`, dokumentasi API di `/docs`.

### Web Admin (`apps/web`)
```bash
cd apps/web
npm install
npm run dev
```
Berjalan di `http://localhost:3000`.

### Mobile (`apps/mobile`)
```bash
cd apps/mobile
npm install
npx expo start
```

### Environment
Salin `.env.example` ke `.env` di `apps/backend`. Untuk mode triage lokal tanpa biaya, biarkan `LLM_API_KEY=` kosong.

`apps/backend/.env.example`:
```
SECRET_KEY=dev-secret-change-me
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
LLM_API_KEY=
DATABASE_URL=sqlite:///./tickets.db
UPLOAD_DIR=./uploads
MAX_FILE_SIZE_MB=5
```

## Fitur
- Register & login (bcrypt + JWT)
- Buat tiket dengan lampiran opsional (.jpg/.png/.pdf, maks 5 MB)
- Triage AI otomatis (kategori: Teknis/Billing/Akun/Umum, prioritas, draft balasan)
- Admin: daftar tiket dengan filter status, ubah status, balas pesan
- Pelapor: daftar tiket sendiri, detail, balas percakapan

## Verifikasi
- Backend dapat diuji via `/docs` (Swagger) atau `curl`.
- Web admin: `npm run build` berhasil.
- Mobile: `tsc --noEmit` berhasil.
- Triage: unit tests di `apps/backend/tests/test_triage.py` lulus (8 tes).

## Catatan Keamanan
- Password di-hash dengan bcrypt (tidak disimpan plain-text).
- Query database menggunakan parameterized query (mencegah SQL injection).
- Upload file divalidasi tipe dan ukuran; nama file disaring (basename) mencegah path traversal.
- Endpoint tiket memerlukan autentikasi JWT.
- Tidak ada API key / secret yang dikompositasi hardcode; `LLM_API_KEY` boleh kosong (mode fallback lokal).
