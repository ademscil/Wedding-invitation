# Studio desain WedInvite

## Alur pemilik

1. Buka `/templates/studio` untuk mencoba studio tanpa login. Tombol **Simpan** di demo menyimpan satu draf di browser saat ini. Tautan koleksi membuka desain awal koleksi. Kembali ke **Studio** dari navigasi utama untuk memuat draf.
2. Masuk dan pilih **Buat Undangan Baru**. Pilih **Pakai draf studio** atau salah satu dari tiga koleksi. Tema isi memakai warna template yang dipilih sesuai akses paket. Template klasik tetap tersedia.
3. Di halaman detail, isi data mempelai, acara, dan bagian lainnya. Klik **Edit di kanvas**. Menyimpan di studio turut menyimpan perubahan formulir. Perubahan pada undangan yang sudah dipublikasikan langsung terlihat saat tautan dimuat ulang.
4. Di **Sampul** dan **Penutup**, tambahkan lapisan teks, bentuk, atau gambar. Geser elemen atau tarik pegangan untuk mengubah ukuran. Pilih dari daftar lapisan untuk menjangkau elemen yang tertutup. Teks mengikuti data melalui `{pria}`, `{wanita}`, `{tanggal}`, dan `{tamu}`. Gunakan baris baru untuk teks panjang. Ukuran huruf mengecil otomatis agar teks tetap dalam bingkai.
5. Di **Isi**, pilih warna dan huruf judul. Gunakan panah untuk mengatur urutan bagian dan ikon mata untuk menyembunyikannya. Data formulir tetap tersimpan. Pratinjau menonaktifkan interaksi dengan isi untuk mencegah pengiriman RSVP atau ucapan.
6. Atur gerakan, jeda awal dan durasi setiap lapisan. **Putar animasi** menampilkan efek halaman. **Pratinjau** menampilkan alur dari sampul sampai penutup. Tombol **Unduh poster PNG** menghasilkan gambar statis 1080 × 1920 tanpa tombol pembuka atau efek 3D. Animasi ditayangkan melalui tautan undangan.
7. Simpan, kembali ke detail dan pilih **Publish** untuk membagikan tautan. **Pakai template klasik** menghapus desain kanvas setelah disimpan.

Pintasan desain mencakup Ctrl/Cmd + Z, Shift + Ctrl/Cmd + Z, Ctrl/Cmd + D, Ctrl/Cmd + S, Delete dan tombol arah. Shift + arah menggeser sepuluh satuan sekaligus.

## Format dan batasan

- Folder proyek `saas-wedding`, remote `ademscil/Wedding-invitation`, domain `saas-wedding-two.vercel.app`.
- Dokumen versi 1 di `Invitation.settings.design` menggunakan koordinat 360 × 640 dan maksimal 24 lapisan per halaman. Tidak perlu migrasi. Tanpa dokumen yang valid, halaman publik memakai renderer klasik.
- Unggahan dari dasbor menggunakan endpoint UploadThing `studioImage` dengan autentikasi dan batas 4 MB per file. Gambar HTTPS eksternal harus tetap tersedia untuk tamu dan memerlukan izin CORS untuk ekspor. Gunakan hanya gambar yang boleh dipublikasikan.
- Teks digambar pada canvas. Gambar asli memakai elemen img untuk menjaga frame WebP. GSAP menangani transformasi lapisan. Three.js dimuat ketika efek terlihat dan membutuhkan WebGL 2. Tanpa WebGL, teks dan gambar tetap berfungsi. Preferensi gerakan minimal menonaktifkan animasi kanvas dan menampilkan frame statis.
- Token, riwayat undo dan contoh nama tamu tidak disimpan sebagai data tamu. Draf demo disimpan di localStorage, sehingga gunakan data contoh di perangkat bersama.
- Tes unit di `src/__tests__/studio.test.ts` dan tes browser di `e2e/studio.spec.ts`. Jalankan Playwright hanya dengan database pengujian khusus karena fixture membuat dan membersihkan akun contoh.

Lihat [aset studio](studio-assets.md) untuk prompt ilustrasi dan asal aset.
