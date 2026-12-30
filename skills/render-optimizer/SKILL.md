---
name: render-optimizer
description: Lanjutkan render lokal Three.js yang terputus atau gunakan ulang PNG saat hanya satu shot direvisi. Perlu halaman deterministik dengan qcFrame dan rencana shot. Cocok untuk iterasi ekspor Playwright dan FFmpeg.
---
# Render ulang bagian yang berubah

Gunakan [alur V2.4](../../docs/v24.md) untuk halaman lokal yang dapat melompat ke nomor frame tanpa bergantung pada urutan pemutaran. Untuk halaman tanpa fungsi audit gunakan [render standar](../../docs/render.md).

1. Pastikan sumber dan aset tetap selama render. Pisahkan direktori sumber, hasil dan cache. Sediakan ruang untuk PNG setiap frame serta versi yang berubah. Hindari cache bersama dari sumber yang tidak tepercaya.
2. Jalankan [alat V2.4](../../tools/qc_v24.py) dengan `--render`, `--plan`, `--cache` dan direktori `--out` baru. Jika dihentikan, pertahankan cache, gunakan keluaran baru dan jalankan perintah yang sama. Lihat [cara verifikasi frame](scripts/cache24.py).
3. Untuk revisi kamera, salin `shot.json` hasil terakhir ke luar direktori sumber. Ubah hanya shot yang diperlukan. Audit tetap mencakup seluruh timeline. Perubahan pada aset bersama membatalkan seluruh cache. Ganti `--epoch` setelah mengubah font sistem, driver, perangkat atau keadaan lain di luar sumber. Bila sumber berubah saat render berjalan, gunakan cache baru.
4. Baca `render.json` untuk jumlah PNG dibuat dan digunakan ulang. FFmpeg menyusun ulang film dari PNG dan master asli. Periksa `gambar.json`, `kontak.jpg`, durasi audio dan sambungan shot.

Jumlah frame yang digunakan ulang tidak sama dengan persentase waktu yang dihemat. Catat waktu aktual dan ukuran cache. Bersihkan hanya cache milik proses yang sudah selesai bila revisi lanjutan tidak diperlukan.
