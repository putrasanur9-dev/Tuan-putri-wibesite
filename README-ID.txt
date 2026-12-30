HADIAH TUAN PUTRI — STARTER WEBSITE

File ini adalah fondasi website versi pertama. Belum live sampai dikonfigurasi dan di-deploy.

ISI FOLDER
- index.html / styles.css / gift.js: halaman hadiah penerima
- admin.html / admin.js: panel editor
- config.example.js: contoh konfigurasi Supabase
- netlify/functions/unlock-gift.js: endpoint verifikasi password hadiah
- supabase/functions/unlock-gift/index.ts: versi Supabase Edge Function alternatif

PENTING SEBELUM DIPAKAI
1. Salin config.example.js menjadi config.js dan isi Project URL + Publishable Key Supabase.
2. Pastikan bucket birthday-gallery tetap PRIVATE.
3. Pastikan akun editor yang dibuat sebelumnya tetap menjadi satu-satunya akun Auth.
4. Deploy Netlify Function dari folder netlify/functions.
5. Atur environment variables Netlify:
   SUPABASE_URL = Project URL
   SUPABASE_SERVICE_ROLE_KEY = Secret/service_role key (hanya di server Netlify; jangan pernah dimasukkan ke config.js atau dibagikan)
   GIFT_PASSWORD_SHA256 = SHA-256 dari password enam digit pilihan pemilik
6. Function membutuhkan akses server-side untuk membaca tabel dan membuat signed URL. Jangan memberi service_role key ke browser.
7. Tabel public.gift_site_content memakai primary key integer id=1. Jika tabel yang sudah dibuat sebelumnya menggunakan id boolean, jalankan migrasi yang sesuai sebelum deploy; jangan menimpa data secara sembarang.

CATATAN STATUS
Ini starter implementasi, bukan website siap publikasi. Sebelum live, perlu menyelesaikan config.js, memastikan tipe kolom id sesuai, deploy function, uji login admin, uji upload, dan uji password penerima. Jangan unggah foto pribadi sebelum pengujian akses selesai.
