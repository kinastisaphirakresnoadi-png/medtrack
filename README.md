# MEDTRACK — panduan konfigurasi dan deployment

MEDTRACK adalah aplikasi web akademik pribadi. Frontend berupa HTML/CSS/JavaScript statis; data akademik disimpan di Supabase. Aplikasi ini belum siap dipakai sebelum konfigurasi Supabase, akun pengguna, dan Google OAuth selesai.

## 1. Siapkan Supabase

1. Buat project di https://supabase.com.
2. Buka **SQL Editor**, jalankan seluruh isi `supabase/schema.sql`.
3. Buka **Authentication → Users → Add user**, buat akun untuk pengguna aplikasi, dan konfirmasi email.
4. Jika aplikasi hanya untuk satu pengguna, matikan **Allow new users to sign up** pada pengaturan Auth. Jangan membuka pendaftaran publik.
5. Buka **Project Settings → API**. Salin Project URL dan anon/publishable key. Jangan pernah memasukkan `service_role` key ke frontend.
6. Bucket `files` dibuat privat oleh SQL. Atur batas ukuran file di Storage sesuai kebutuhan.

## 2. Siapkan Google Calendar API

1. Buat project di https://console.cloud.google.com.
2. Aktifkan **Google Calendar API**.
3. Atur OAuth consent screen. Untuk penggunaan pribadi, tambahkan akun Google yang akan dipakai sebagai test user selama aplikasi masih berstatus Testing.
4. Buat OAuth Client ID bertipe **Web application**.
5. Tambahkan domain deployment ke **Authorized JavaScript origins** (contoh: `https://nama-aplikasi.vercel.app`). Tidak perlu menaruh client secret di frontend.
6. Salin Google Client ID.

## 3. Deploy ke Vercel

1. Buat repository GitHub privat dan unggah folder proyek.
2. Jangan unggah `.env`, `public/config.js`, atau `data/seed-backup.json` ke repository.
3. Import repository ke Vercel. Framework: **Other**; Build Command: `node build.js`; Output Directory: `public`.
4. Isi environment variables:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `GOOGLE_CLIENT_ID`
5. Deploy. Setelah URL Vercel tersedia, tambahkan URL tersebut ke Authorized JavaScript origins pada Google Cloud.
6. Buka URL aplikasi, masuk dengan akun Supabase yang dibuat pada langkah 1.

## 4. Hubungkan Google Calendar

1. Buat kalender khusus bernama **MEDTRACK** di Google Calendar. Ini disarankan agar sinkronisasi tidak mencampur agenda pribadi lain.
2. Di MEDTRACK, buka **Settings → Sambungkan**.
3. Berikan izin Google, lalu pilih kalender MEDTRACK dari daftar.
4. Tekan **Sinkron sekarang** untuk sinkronisasi pertama.

## 5. Pulihkan data awal

Jika memiliki backup JSON dari versi sebelumnya, buka **Settings → Pulihkan backup** dan pilih file tersebut. File `data/seed-backup.json` merupakan data awal yang disertakan terpisah dari repository; pilih file itu secara manual bila memang ingin mengimpor data contoh/hasil migrasi yang tersedia.

Backup hanya mencakup data JSON aplikasi. File materi dan foto yang tersimpan di Supabase Storage tidak ikut di dalam backup JSON dan perlu dipindahkan/diunggah secara terpisah.

## Batasan versi ini

- Sinkronisasi Google Calendar berjalan setiap 5 menit **hanya selama halaman terbuka dan token Google masih berlaku**. Token akses saat ini disimpan di memori browser; jika sesi berakhir, pengguna perlu menyambungkan kembali.
- Sinkronisasi hanya mencakup event pada kalender yang dipilih, dari 30 hari ke belakang sampai 365 hari ke depan.
- Deadline yang diisi pada detail materi belum otomatis dibuat menjadi event Google Calendar.
- Event berulang dan event lintas hari belum didukung sebagai alur edit yang aman dari MEDTRACK. Kelola jenis event tersebut langsung dari Google Calendar.
- Jika terjadi konflik perubahan pada event yang sama, aplikasi meminta pengguna memilih versi MEDTRACK atau Google.
- Upload saat ini berfungsi sebagai penyimpanan lampiran. Belum ada ekstraksi otomatis isi PDF/PPT/DOC, OCR, atau pembentukan checklist berbasis AI.
- Timer berjalan dan preferensi tema disimpan lokal pada browser; riwayat sesi belajar disimpan ke Supabase setelah sesi diselesaikan.
- Versi ini ditujukan untuk penggunaan pribadi dengan satu akun. Jangan aktifkan pendaftaran publik tanpa menambahkan pengujian dan penguatan keamanan yang sesuai.

## Memperbarui aplikasi

Data akademik berada di Supabase, sehingga deploy ulang tidak menghapus data tabel. Tetap unduh backup sebelum pembaruan besar. Jangan menghapus project Supabase atau bucket Storage saat memperbarui frontend.
