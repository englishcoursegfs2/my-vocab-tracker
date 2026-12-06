# My Vocab Tracker v1.0
PWA pribadi untuk vocabulary bahasa Inggris. Tanpa framework, database server, atau API berbayar.

## Coba di komputer
Buka index.html langsung untuk mencoba antarmuka. Penyimpanan file lokal dapat berbeda menurut browser. Untuk instalasi dan offline, gunakan HTTPS atau localhost. Jika Python tersedia, dari folder proyek jalankan `python -m http.server 8000`, lalu buka http://localhost:8000.

## Publikasi dengan GitHub Pages
1. Buat repository public `my-vocab-tracker` di https://github.com/new.
2. Ekstrak ZIP. Upload semua isi folder proyek (bukan ZIP/folder luarnya) ke root repository, lalu Commit changes.
3. Buka Settings → Pages. Source: Deploy from a branch. Branch: main, folder / (root). Save.
4. Setelah deployment berhasil, buka alamat yang ditampilkan GitHub Pages. Pastikan HTTPS aktif.
5. Android/Chrome: menu → Install app / Add to Home screen. iPhone/Safari: Share → Add to Home Screen. Setelah service worker terpasang, halaman tersedia offline.

## Data dan batasan
- Data vocabulary, jurnal dan progres berada di localStorage pada origin dan browser yang digunakan. Kode situs public, data pribadi tidak dikirim ke GitHub. Jangan commit file backup pribadi.
- Tidak ada login atau sinkronisasi perangkat. Gunakan Settings → Export backup dan Restore backup. Restore mengganti data yang ada. File backup memuat data pribadi dalam JSON biasa; simpan secara aman.
- Arti dan contoh dimasukkan manual. Tombol prompt membantu menyalin pertanyaan ke ChatGPT, bukan panggilan API.
- Pronunciation menggunakan speech synthesis browser; ketersediaan suara dan akses offline bergantung pada perangkat.
- Review: Ingat menaikkan tahap, interval 1/3/7/14/30 hari. Sulit mengulang besok tanpa perubahan tahap; Lupa reset tahap dan ulang besok. Mastered adalah indikator latihan saja.
- Untuk pembaruan file, ubah versi CACHE pada sw.js agar cache offline diperbarui.
