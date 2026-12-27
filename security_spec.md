# Security Specification — Undangan Pernikahan Nadia & Dimas

## Data Invariants
1. Setiap dokumen RSVP pada `/rsvps/{rsvpId}` memiliki ID valid (`^[a-zA-Z0-9_\-]+$`, panjang maksimal 128 karakter).
2. Dokumen `/rsvps/{rsvpId}` tidak menyimpan PII (email, nomor telepon, alamat rumah). Hanya nama tampilan, status kehadiran, sesi, jumlah tamu, ucapan, slug URL, dan server timestamp.
3. Hanya field yang diizinkan (`guestName`, `guestSlug`, `attendance`, `session`, `guestCount`, `message`, `createdAt`) yang dapat ditulis saat `create`.
4. `guestName` wajib string berukuran 2–100 karakter; `message` maksimal 600 karakter; `guestSlug` maksimal 120 karakter dan hanya alfanumerik, `-`, atau `_`.
5. `attendance` hanya boleh salah satu dari `hadir`, `ragu`, `tidak_hadir`.
6. `session` hanya boleh salah satu dari `akad`, `resepsi`, `keduanya`, `none`. Jika `attendance == 'tidak_hadir'`, maka `guestCount` harus `0` dan `session` harus `'none'`.
7. `guestCount` adalah integer `0..5`.
8. `createdAt` wajib sama dengan `request.time` (server timestamp).
9. Dokumen RSVP bersifat immutable bagi tamu publik: `update` dan `delete` ditolak bagi klien publik (hanya admin terverifikasi di `/admins/{uid}` yang dapat memoderasi/menghapus).

## "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Shadow field injection: menambahkan `"isAdmin": true` saat `create`.
2. Empty `guestName`: `{"guestName": ""}`.
3. Oversized `guestName`: string > 100 karakter.
4. Oversized `message`: string > 600 karakter.
5. Invalid `attendance`: `"attendance": "mungkin"`.
6. Invalid `session`: `"session": "vip_only"`.
7. Negative `guestCount`: `"guestCount": -1`.
8. Excessive `guestCount`: `"guestCount": 99`.
9. Client-spoofed `createdAt`: menggunakan tanggal klien selain `request.time`.
10. Invalid `guestSlug`: mengandung spasi atau karakter `<script>`.
11. Unauthorized `update` pada dokumen RSVP yang sudah tersimpan oleh pengunjung anonim.
12. Unauthorized `delete` pada dokumen RSVP oleh pengunjung anonim.
