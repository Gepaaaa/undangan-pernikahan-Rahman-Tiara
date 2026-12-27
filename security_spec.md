# Security Specification — Undangan Pernikahan Rahman & Tiara

## Data Invariants
### Collection: `/rsvps/{rsvpId}`
1. ID dokumen valid (`^[a-zA-Z0-9_\-]+$`, 1–128 karakter).
2. Tidak menyimpan PII sensitif (email, telepon, alamat rumah).
3. Field diizinkan saat `create`: `guestName`, `guestSlug`, `attendance`, `session`, `guestCount`, `message`, `createdAt` (semua wajib).
4. `guestName`: string 2–100 karakter; `guestSlug`: string 0–120 karakter (`^[a-zA-Z0-9_\-]*$`); `message`: string 0–600 karakter.
5. `attendance`: enum `hadir` | `ragu` | `tidak_hadir`.
6. `session`: enum `akad` | `resepsi` | `keduanya` | `none`. Jika `tidak_hadir`, maka `guestCount == 0` dan `session == 'none'`; jika hadir/ragu, `guestCount` 1–5 dan `session != 'none'`.
7. `createdAt`: wajib sama dengan `request.time` saat `create`, dan tetap immutable (`incoming().createdAt == existing().createdAt`) saat `update` oleh admin.
8. **Akses Privat**: Hanya admin terverifikasi (`email_verified == true` dan email pemilik atau terdaftar di `/admins/{uid}`) yang dapat `get`, `list`, `update`, atau `delete`. Pengunjung publik hanya dapat `create` RSVP baru (tidak dapat membaca daftar tamu maupun jumlah kehadiran).

### Collection: `/invites/{inviteCode}`
1. ID dokumen (`inviteCode`) adalah kode acak alfanumerik (`^[a-zA-Z0-9_\-]{6,32}$`).
2. Field saat `create`: `guestName` (string 2–100 karakter), `code` (string sama persis dengan `inviteCode`), `createdAt` (`request.time`).
3. **Akses**:
   - `get`: diizinkan agar tamu yang membuka URL `/{inviteCode}` dapat melihat namanya sendiri tanpa perlu login.
   - `list`, `create`, `update`, `delete`: hanya admin terverifikasi (`isAdmin()`). Tamu publik tidak dapat mendata/scraping semua link tamu maupun memalsukan kode undangan baru.

## "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Public `list` pada `/rsvps` oleh tamu tanpa login.
2. Public `get` pada `/rsvps/{id}` oleh tamu tanpa login.
3. Public `list` pada `/invites` oleh tamu tanpa login (scraping semua nama tamu).
4. Public `create` pada `/invites/{code}` oleh tamu tanpa login (memalsukan link).
5. Shadow field injection pada `/rsvps` (`"isAdmin": true`).
6. Shadow field injection pada `/invites` (`"extra": "hack"`).
7. Mismatched `code` pada `/invites/{inviteCode}` (`data.code != inviteCode`).
8. Invalid/short `inviteCode` (`"ab"` atau mengandung spasi/`<script>`).
9. Spoofed email tanpa `email_verified == true` mencoba `list` `/rsvps`.
10. Client-spoofed `createdAt` pada `create` atau perubahan `createdAt` saat `update`.
11. Invalid `attendance` / `guestCount` (misal `"attendance": "mungkin"`, `"guestCount": 99`, atau `tidak_hadir` dengan `guestCount: 2`).
12. Value poisoning saat admin `update` `/rsvps` (mengubah `guestName` menjadi > 100 karakter atau tipe non-string).
