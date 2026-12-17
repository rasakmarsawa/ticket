# FLOW

## Alur User (Pelapor)
1. Pelapor buka aplikasi mobile, memilih Login atau Register.
2. Setelah login, pelapor lihat daftar tiket miliknya dengan badge status.
3. Pelapor menekan "Buat Tiket", mengisi judul dan deskripsi, pilih lampiran opsional, lalu kirim.
4. Backend menyimpan tiket dan menjalankan triage AI (fallback rule-based saat LLM_API_KEY kosong).
5. Pelapor melihat detail tiket, status, dan thread percakapan dengan admin; dapat mengirim balasan baru.

## Alur Sistem (Admin CS)
1. Admin login melalui halaman `/login` web admin, token disimpan.
2. Admin buka `/tickets`, melihat tabel semua tiket, filter berdasarkan status.
3. Admin buka `/tickets/[id]`, melihat detail keluhan, link lampiran, dan panel saran AI (category, priority, draft_reply).
4. Admin mengubah status tiket via dropdown/tombol (`PUT /tickets/{id}`).
5. Admin mengetik balasan di form thread dan mengirim (`POST /tickets/{id}/messages`).
6. Pelapor menerima balasan di aplikasi mobile.

## Mermaid (teks)
```mermaid
sequenceDiagram
    participant U as Pelapor (Mobile)
    participant B as Backend (FastAPI)
    participant W as Admin (Web)
    U->>B: POST /auth/register atau /auth/login
    B-->>U: JWT access token
    U->>B: POST /upload (lampiran opsional)
    B-->>U: file_id
    U->>B: POST /tickets (attachment_file_id)
    B->>B: triage_ticket(description) (fallback jika LLM_API_KEY kosong)
    B-->>U: response tiket
    W->>B: POST /auth/login
    W->>B: GET /tickets?status=
    B-->>W: daftar tiket
    W->>B: GET /tickets/{id}
    B-->>W: detail + lampiran + messages + triage
    W->>B: PUT /tickets/{id} (status)
    W->>B: POST /tickets/{id}/messages (balasan)
    B-->>W: pesan tersimpan
    U->>B: GET /tickets/{id} (lihat balasan admin)
```
