---
name: auto-qc
description: Audit seluruh frame adegan Three.js yang menyediakan data kamera dan pose. Temukan subjek hilang, margin subtitle terlewati, serta benda menembus. Periksa juga rentang hitam atau diam pada MP4 jadi.
---
# Audit otomatis per frame

Tentukan objek yang *wajib* terlihat pada setiap shot. Gunakan kepala untuk bidikan wajah, tubuh untuk bidikan penuh, serta benda utama saat muncul. Pilih margin sesuai media tujuan. Jangan mempersempit margin untuk menghapus temuan.

1. Jika hanya tersedia video, jalankan `python skills/auto-qc/scripts/gambar.py film.mp4 --hold 24` dari akar koleksi. Tinjau rentang hitam atau hampir diam yang ditandai. Periksa stream, waktu dan jumlah frame dengan [periksa-animasi](../periksa-animasi/SKILL.md).
2. Untuk halaman Three.js lokal, ikuti [kontrak demo](../../docs/v24.md) dan [contoh penghubung](../../examples/v24/jembatan.mjs). Gunakan [project dan caption](scripts/proyeksi.mjs) sesudah pose, kamera dan teks diperbarui. Ukur objek melalui matriks kamera dan teks dari DOM. Masukkan subjek yang diharapkan meski objeknya hilang. Tandai juga penetrasi dari [collision-guard](../collision-guard/SKILL.md).
3. Jalankan [alat audit](../../tools/qc_v24.py) dengan rencana shot yang mencakup semua frame. Mulai tanpa `--fix`. Lihat ID shot, frame pertama dan nama objek di `sebelum.json`. Jika ada temuan, ekspor diblokir dengan kode 2.
4. Untuk revisi, gunakan [auto-fix](../auto-fix/SKILL.md) atau perbaiki sumber di salinan proyek. Tinjau ulang gambar di sekitar frame bermasalah. Simpan laporan dan sebutkan objek yang benar-benar diperiksa.

Proyeksi memakai sudut kotak lokal tiap mesh. Gunakan objek batas terpisah untuk instans, sprite dan skin. Efek shader, benda terhalang dan salah ekspresi perlu pemeriksaan gambar. Jika data geometri tidak tersedia, batasi kesimpulan pada sampel atau hasil dekode video.
