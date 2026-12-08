# My Vocab Tracker v3.0 — Student Edition

Upgrade dari ZIP v2 asli. Tetap satu alamat: https://englishcoursegfs2.github.io/my-vocab-tracker/ . Tidak membuat proyek Supabase baru.

## 1. Sebelum upgrade (PENTING)
1. Di website **versi lama**, Settings → Export backup (.json). Simpan di laptop pribadi. Jika punya data lokal berbeda pada HP/laptop, ekspor dari masing-masing. Jangan unggah backup pribadi ke GitHub.
2. Jika ada snapshot cloud lama, pertahankan. Jangan menghapus project Supabase, tabel, user, atau data lama. Cadangkan database/policy yang ada di Supabase sebelum menjalankan SQL baru. SQL baru sengaja mengganti seluruh policy tabel `vocab_snapshots` dengan policy pemilik saja; jika project dipakai aplikasi lain, tinjau dulu.
3. Simpan ZIP versi lama sebagai cadangan kode. Kunci localStorage versi lama `my-vocab-tracker-v1` tidak dihapus, tetapi tidak dibaca otomatis oleh v3, agar siswa lain tidak menerima data lama. Gunakan file backup untuk migrasi; jangan clear browser data sebelum backup.

## 2. Siapkan Supabase (satu kali, oleh guru)
1. Buka https://supabase.com/dashboard dan pilih project yang sudah dipakai v2.
2. SQL Editor → New query. Buka `supabase-v3.sql` dengan text editor, salin seluruh isinya, paste, Run. Script mempertahankan row lama dan memakai tabel `vocab_snapshots` dengan kolom `user_id`, `payload`, `revision`. Jika terjadi error, jangan menghapus tabel; hentikan dan periksa schema existing. SQL dijalankan dalam transaksi. RLS membatasi tiap pengguna pada snapshot sendiri; siswa tidak bisa memberi dirinya peran guru.
3. Authentication → URL Configuration. Site URL dan Redirect URLs: `https://englishcoursegfs2.github.io/my-vocab-tracker/` (sertakan garis miring terakhir). Jika testing localhost, tambahkan URL testing terpisah. Jangan mengizinkan redirect wildcard luas.
4. Authentication → Sign In / Providers → Email: aktifkan email/password dan allow new users to sign up. Pertahankan konfirmasi email. Set minimum password sesuai kebijakan (aplikasi meminta minimal 8 karakter untuk pendaftaran/reset).
5. Siapkan custom SMTP (Authentication → Emails/SMTP) sebelum mengundang kelas. Email bawaan Supabase memiliki batas pengiriman dan bisa hanya mengirim ke email anggota project. Uji pendaftaran dan reset dengan email siswa yang nyata. Aktifkan rate limits/CAPTCHA bila sesuai; bila CAPTCHA diaktifkan, frontend perlu integrasi CAPTCHA sebelum signup dapat dipakai. Hindari membagikan kredensial admin.
6. Buka Connect / Settings → API Keys (nama menu dapat berbeda). Salin **Project URL** dan **Publishable key** (`sb_publishable_...`) atau legacy `anon` key. Jangan gunakan `service_role`, `sb_secret_...`, password database, atau key Gemini/ElevenLabs. Public key memang ditujukan untuk frontend; RLS yang membatasi akses.

## 3. Isi config.js dan publish
Buka `config.js` di Notepad. Isi dua nilai publik berikut dengan nilai project sendiri (jangan gunakan contoh):
```js
window.VOCAB_CONFIG = {
  url: 'https://YOUR-PROJECT.supabase.co',
  key: 'sb_publishable_YOUR_PUBLIC_KEY',
  enablePaidAI: false
};
```
Simpan. Di https://github.com/englishcoursegfs2/my-vocab-tracker → Add file → Upload files. Unggah isi folder paket (bukan file ZIP), minimal `index.html`, `v3-learning.js`, `accounts.js`, `config.js`, `sw.js`. Ikon dan manifest tidak berubah. `README.md` dan `supabase-v3.sql` boleh disimpan di repo (tidak mengandung secret). File `v2.js` lama boleh dibiarkan di repo; v3 tidak memakainya.
Commit changes ke branch main. Setelah deployment GitHub Pages sukses, buka website, refresh keras (Ctrl+F5). Jika cache PWA versi lama masih muncul, tutup semua tab aplikasi, buka lagi dan refresh. Jangan clear site data sebelum memastikan backup. Jika config diubah kemudian, bump CACHE di sw.js.

## 4. Masuk kembali dan migrasi data pemilik
- Akun Supabase lama tetap bisa digunakan. Masuk sekali dengan email dan password lama; session SDK disimpan dan diperbarui otomatis. Password tidak disimpan oleh kode aplikasi. Browser pribadi dengan penyimpanan normal akan memulihkan sesi, kecuali sesi expired/revoked, penyimpanan dibersihkan, atau browser privat.
- Bila snapshot lama ada di cloud, perangkat baru otomatis mengambilnya. Tunggu status `Tersinkron` sebelum Restore backup.
- Jika data lama hanya di browser atau backup lebih lengkap, Settings → Restore backup (.json), pilih backup yang sudah diperiksa, konfirmasi. Restore mengganti isi akun dan akan tersinkron; ekspor snapshot akun saat ini terlebih dahulu jika ada data penting. Jika timbul konflik, pilih versi dengan hati-hati; tidak ada merge otomatis.
- Data lokal v2 tidak otomatis diwariskan ke akun pertama. Jika belum sempat ekspor dan situs sudah ter-upgrade, jangan clear storage. Di browser asal, data lama masih ada di localStorage key `my-vocab-tracker-v1`; pengelola dapat mengambil JSON melalui DevTools → Application → Local Storage. Simpan sebagai .json secara privat, lalu restore ke akun yang benar. Jangan bagikan file ini.
- Gunakan Sign out pada komputer bersama. Data lokal dan file recovery tiap akun tetap berada di browser, tidak dienkripsi; orang yang dapat mengakses profil browser/DevTools bisa membaca penyimpanannya. Gunakan profil browser terpisah untuk perangkat bersama. Untuk penghapusan lokal, pastikan sync/backup dahulu.

## 5. Guru dan siswa
- Siswa membuka link yang sama, Create student account, konfirmasi email, Sign in. Mereka tidak perlu mengisi URL Supabase atau public key jika config sudah diisi. Pendaftaran bersifat terbuka; siapa pun yang tahu link bisa mendaftar jika signup diaktifkan. Belum ada kode undangan/kelas otomatis. Jika perlu akses terbatas, jangan buka signup publik sebelum menambahkan alur undangan.
- Setelah kamu sign in dengan akun sendiri, di SQL Editor jalankan (ganti email):
```sql
insert into public.vocab_teachers(user_id)
select id from auth.users where lower(email)=lower('guru@example.com')
on conflict do nothing;
```
- Setelah masing-masing siswa mendaftar dan memberi izin monitoring, jalankan:
```sql
insert into public.vocab_teacher_students(teacher_id,student_id)
select t.id,s.id from auth.users t cross join auth.users s
where lower(t.email)=lower('guru@example.com')
  and lower(s.email)=lower('siswa@example.com')
on conflict do nothing;
```
- Refresh website akun guru. Tab Teacher akan muncul. Dashboard hanya memberikan email, jumlah kata, mastered, jumlah latihan, dan tanggal belajar terakhir dari snapshot cloud siswa yang ditugaskan. Tidak menampilkan jurnal/catatan pribadi. Angka ini berasal dari data siswa, bukan nilai ujian yang diverifikasi. Atur persetujuan dan kebijakan privasi, termasuk persetujuan wali bila diperlukan. Untuk mencabut akses, hapus assignment terkait di tabel `vocab_teacher_students`.

## 6. Cara sync dan batasan
- Snapshot pribadi tersimpan lokal per project dan user ID; perubahan otomatis di-upload setelah jeda singkat, dan diperiksa ulang saat online, pindah halaman, fokus kembali, atau setiap 30 detik ketika halaman aktif. Perangkat lain mengambil snapshot terbaru saat tidak ada perubahan lokal dan halaman aman untuk diperbarui (Home, Settings, Words, Teacher).
- Konflik dua perangkat tidak di-merge. Settings → Sync now; jika konflik, ekspor backup dan pilih Use cloud version atau Keep this device version. Versi cloud dan/atau lokal sebelumnya dicadangkan di browser melalui Recovery backup sesuai pilihan. Backup recovery terakhir bisa terganti pada operasi berikutnya.
- Jangan mengedit akun yang sama dari dua tab sekaligus; jika perubahan tab lain terdeteksi, ekspor perubahan yang perlu diselamatkan dan muat ulang. Tidak ada jaminan merge atomik antar-tab. Sync perlu jaringan; data lokal tetap ada saat offline setelah sesi terbuka. Membuka ulang secara offline memerlukan SDK yang sudah tercache dan sesi yang dapat dipulihkan; jika expired, login online mungkin diperlukan. PWA menyimpan app shell, bukan respons API pribadi. SDK dipin ke 2.49.4 dan dimuat dari jsDelivr; koneksi ke CDN diperlukan pertama kali. Tinjau versi SDK dan keamanan sebelum deployment produksi.
- Browser pronunciation, vocabulary, review, practice, quiz, conversation, TOEFL pack, dictionary dan backup tetap ada. AI Gemini dan ElevenLabs perlu Edge Function lama dan quota; tombol AI tidak dapat memanggil layanan dari aplikasi jika `enablePaidAI:false`. **Ini bukan pembatas keamanan server.** Sebelum membuka pendaftaran, pastikan Edge Function `vocab-assistant` di project lama menolak student secara default atau menerapkan otorisasi, quota per akun, dan rate limiting; jika tidak dapat memeriksa, nonaktifkan endpoint/secret berbayar dulu. Mengubah config saja tidak mencegah request API langsung.

## 7. Checklist pengujian sebelum membagikan link
- [ ] Login akun lama; refresh, tutup browser, buka lagi; cek masih login.
- [ ] Backup lama berhasil direstore dan jumlah kata/latihan cocok.
- [ ] Daftar dua siswa uji (email berbeda), konfirmasi email, reset password.
- [ ] Simpan kata siswa A, sign out, login siswa B: kata A tidak terlihat; login A kembali: kata muncul.
- [ ] Login A pada perangkat kedua: data muncul; edit satu kata dan tunggu sync; cek perangkat pertama.
- [ ] Uji edit offline pada dua perangkat: konflik muncul, tidak otomatis menimpa perubahan; backup berfungsi.
- [ ] Uji RLS langsung dengan akun siswa A dan B: akses snapshot orang lain ditolak/hasil kosong; anon tidak bisa membaca snapshot; RPC teacher tidak mengembalikan data siswa bagi akun yang tidak berhak. Jangan memakai service_role untuk tes RLS.
- [ ] Tetapkan akun guru dan satu siswa uji; dashboard hanya menampilkan siswa yang ditugaskan.
- [ ] Pastikan endpoint AI berbayar tidak bisa dipakai akun siswa tanpa izin/limit server.

Status pengembangan: sintaks JS dicek secara lokal. Uji integrasi Supabase, email, RLS dan deployment membutuhkan project asli; tidak dilakukan oleh pembuat paket. Jangan bagikan link ke kelas sebelum checklist keamanan dan fungsi lulus.
