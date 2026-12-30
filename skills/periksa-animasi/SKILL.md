---
name: periksa-animasi
description: Periksa hasil render, durasi suara, batas aman, objek yang menembus, set kosong, sambungan shot dan sinkronisasi subtitle sebelum distribusi.
---
# Pemeriksaan sebelum tayang

Pisahkan hasil ukur dari penilaian mata. Catat frame, objek, sebab, dan perubahan yang diperlukan. Simpan laporan bersama render.

Untuk set Three.js, periksa [isi zona](../world-builder/SKILL.md) dan [kotak batas setiap pose](../collision-guard/SKILL.md). Bandingkan frame yang sama setelah lompat waktu dengan [audit V2.3](../../docs/v23.md).

## 1. Uji sebelum render

Pilih frame pertama, tengah dan terakhir tiap shot ditambah kontak tangan, turn-around, ekstrem gerak kamera, cut, puncak cahaya, dan satu frame di kedua sisi benturan. Gunakan [alat rencana](../bang-story/SKILL.md) untuk daftar dasar. Putar juga cuplikan pendek pada kecepatan normal dan 0,25×.

- Kamera dari belakang bahu wajib memperlihatkan lawan bicara. Sumbu percakapan tidak boleh berpindah secara tidak sengaja. Periksa fokus mata, pose mendengar, sendi, telapak dan tumpuan kaki.
- Buka pintu, geser kamera hingga ujung lintasan, dan lihat pantulan kaca. Jika terlihat langit kosong di bawah lantai atau celah tanpa latar, tambahkan dinding balik, ruangan kedua, atap, bangunan jauh atau kabut sesuai konteks. Jangan sekadar menutupinya dengan teks.
- Periksa jarak pintu yang berayun, lemari, ranjang, bahu, lengan dan benda yang dibawa. Gunakan bounding box dunia sebagai penyaring. Pastikan pada mesh atau proksi sendi apakah tumbukan nyata atau kontak yang disengaja. Untuk gerak cepat, periksa lintasan antara dua pose.
- Cek rumah dan toko dari sisi serta belakang. Tetapkan batas lahan dan akses jalan sebelum menggandakan bangunan. Sisakan ruang untuk putaran tokoh dan properti.

## 2. Audit teknis

Jalankan dari akar repo. Contoh ini untuk master dengan audio.

```bash
python skills/periksa-animasi/scripts/cek.py output/film.mp4 --size 1080x1920 --fps 30 --frames 3000 --sheet output/lembar.jpg
```

Gunakan `--silent` untuk film bisu. Garis merah merupakan panduan produksi yang bisa diubah lewat `--margin kiri,atas,kanan,bawah` dalam pecahan layar. Ganti nilainya sesuai antarmuka tujuan. Lembar kontak adalah sampel.

Untuk audit seluruh frame, proyeksikan semua sudut batas subjek dari kamera setelah FOV, guncangan dan rotasi. Sertakan ukuran teks sesudah diukur dan perhitungkan perpindahan piksel oleh efek. Catat hasil akhir per frame sebagai JSONL. Contoh satu baris untuk `--bounds output/batas.jsonl`:

```json
{"frame":0,"fokus":["wajah","angka"],"kotak":{"wajah":[0.24,0.28,0.72,0.59],"angka":[0.37,0.15,0.58,0.22]},"tembus":[]}
```

Urutan koordinat adalah kiri, atas, kanan, bawah, dari titik kiri atas layar. Tulis daftar kosong pada frame tanpa subjek. Masukkan pasangan yang benar-benar menembus ke `tembus`. Pemeriksa menolak baris yang hilang, indeks ganda, subjek yang hilang, kotak menyentuh margin dan penetrasi yang dilaporkan. Ia tidak mendeteksi objek dari piksel atau membuktikan semua benda terlihat. Validasi juga mask, depth dan kontak visual bila dibutuhkan.

## 3. Pemeriksaan manusia

Dengarkan awal, tengah, akhir dan sambungan antarbagian. Cek suara yang berganti karakter, kata akhir terpotong, bunyi ganda, waktu diam dan sinkron bibir. Lihat subtitle pada layar kecil. Simpan hasil versi sebelumnya. Bersihkan frame sementara milik proses sendiri setelah output lolos. Catat apa yang belum diuji.

Gunakan [auto-qc](../auto-qc/SKILL.md) untuk mencatat semua masalah per frame atau mencari rentang video hitam dan diam. Gunakan [auto-fix](../auto-fix/SKILL.md) bila diminta mengoreksi temuan.
