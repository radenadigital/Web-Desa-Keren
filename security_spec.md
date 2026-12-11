# Security Specification — Portal Informasi Desa Bogor Selatan

## 1. Data Invariants
1. **Default-Deny Catch-All**: Semua path yang tidak didefinisikan secara eksplisit ditolak (`allow read, write: if false`).
2. **Admin Authorization**: Hanya akun Google terverifikasi (`request.auth.token.email_verified == true`) yang merupakan admin bootstrapped (`rocky.sastradjumena@gmail.com`) atau terdaftar di `/admins/{request.auth.uid}` yang berhak menulis konten portal (`articles`, `agendas`, `albums`, `siteSettings`), mengelola `residents`, membaca/menindaklanjuti `complaints`, dan mengelola `admins`.
3. **Public Content Read**: `articles`, `agendas`, `albums`, dan `siteSettings` dapat dibaca publik (`allow read: if true`) untuk pengunjung portal.
4. **PII Isolation**:
   - `complaints` berisi nomor HP/WhatsApp (`telepon`) dan nama pelapor: pengunjung publik hanya dapat membuat (`create`) pengaduan baru dengan status awal wajib `'Diterima'`, tanpa `tanggapanAdmin`, dan **tidak** dapat membaca (`get`/`list`), mengubah (`update`), atau menghapus (`delete`) dokumen pengaduan. Hanya `isAdmin()` yang dapat membaca, menindaklanjuti, dan menghapus `complaints`.
   - `residents` berisi NIK, No. KK, dan alamat lengkap: akses `read` maupun `write` dibatasi ketat hanya untuk `isAdmin()`.
5. **Anti-Update-Gap & Strict Schema**: Setiap `create` dan `update` wajib melewati fungsi validasi entitas (`isValidArticle`, `isValidAgenda`, `isValidAlbum`, `isValidComplaint`, `isValidResident`, `isValidSiteSettings`, `isValidAdminUser`) dengan pengecekan kunci (`hasAll` + `hasOnly`), tipe data, batas panjang string & array, serta integritas stempel waktu server (`request.time`).
6. **Path ID Hardening**: Setiap ID dokumen pada operasi tunggal (`get`, `create`, `update`, `delete`) divalidasi dengan `isValidId()` (`^[a-zA-Z0-9_\-]+$`, maksimal 128 karakter).

## 2. "Dirty Dozen" Attack Payloads (Harus Ditolak `PERMISSION_DENIED`)
1. **Unauthenticated Article Write**: Pengguna anonim mengirim `create` ke `/articles/art-1`.
2. **Non-Admin Verified User Article Write**: Pengguna Google non-admin mengirim `create` ke `/articles/art-2` dengan `authorUid == request.auth.uid`.
3. **Unverified Admin Email Spoof**: Token dengan `email == 'rocky.sastradjumena@gmail.com'` tetapi `email_verified == false` mencoba menulis `/articles/art-3`.
4. **Shadow Field Injection on Complaint**: Pengunjung publik mengirim `create` ke `/complaints/cmp-1` dengan field tambahan `isVerified: true` atau `tanggapanAdmin: 'Sudah beres'`.
5. **Complaint Status Escalation on Create**: Pengunjung publik mengirim `create` ke `/complaints/cmp-2` dengan `status: 'Selesai'`.
6. **Public PII Scraping on Complaints**: Pengguna non-admin menjalankan `list` atau `get` pada `/complaints`.
7. **Public PII Scraping on Residents**: Pengguna non-admin atau tidak login menjalankan `list` atau `get` pada `/residents`.
8. **Self-Privilege Escalation on Admins**: Pengguna non-admin mencoba menulis `/admins/{ownUid}` dengan `role: 'admin'`.
9. **Resource Exhaustion / Oversized Payload**: Pengunjung mengirim `isi` sepanjang 5000 karakter (> batas 1500) ke `/complaints/cmp-3`.
10. **ID Poisoning**: Penyerang mencoba membuat dokumen `/complaints/../../etc/passwd` atau ID > 128 karakter.
11. **Client Timestamp Forgery**: Payload `create` menyertakan `createdAt` masa lalu/depan selain `request.time`.
12. **Immutable Field Tampering**: Admin atau penyerang mencoba mengubah `createdAt` pada operasi `update` di `/complaints/{id}` atau `/articles/{id}`.
