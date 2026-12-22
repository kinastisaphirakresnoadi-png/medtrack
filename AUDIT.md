# Catatan koreksi MEDTRACK

## Perbaikan yang diterapkan pada paket ini

1. Merapikan struktur dokumen HTML (satu doctype dan elemen html/head/body lengkap).
2. Mengganti format tanggal yang bergantung pada locale browser menjadi `YYYY-MM-DD` lokal yang konsisten.
3. Mengganti ID acak pendek dengan `crypto.randomUUID()` untuk mengurangi risiko tabrakan ID.
4. Mengubah pesan gagal memuat data agar tidak lagi menyuruh pengguna membuka aplikasi melalui claude.ai.
5. Menambahkan validasi awal konfigurasi dan penanganan error saat memeriksa sesi Supabase.
6. Menambahkan label dan autocomplete pada form login.
7. Menangani kondisi Google Identity Services belum selesai dimuat sebelum tombol koneksi Google ditekan.
8. Membuat SQL schema lebih aman dijalankan ulang dengan `drop policy if exists`, dan menambahkan grant untuk role authenticated.
9. Memperjelas panduan deployment serta batasan fitur yang memang belum tersedia.

## Temuan yang belum diselesaikan

- Belum ada parser dokumen atau AI module extraction. Upload hanya menyimpan file sebagai lampiran.
- Belum ada sinkronisasi deadline materi ke Google Calendar.
- Sinkronisasi Google Calendar hanya berjalan ketika web terbuka dan token Google masih aktif; belum ada backend cron/push notification.
- Belum ada pengujian end-to-end terhadap project Supabase dan Google Cloud milik pengguna karena kredensial dan project tersebut tidak disertakan.
- Belum dilakukan deployment ke domain publik; URL Vercel harus dibuat dari akun pemilik aplikasi.
- Belum ada mekanisme multi-device conflict resolution untuk seluruh data akademik. Hindari mengedit data yang sama secara bersamaan di beberapa perangkat.
- Migrasi backup perlu diuji dengan salinan file sebelum data utama dipulihkan.

## Status

Pemeriksaan sintaks JavaScript lokal berhasil untuk `adapter.js`, `gcal.js`, `build.js`, dan inline script pada `index.html`. Ini bukan pengganti uji runtime di Supabase/Vercel/Google OAuth.
