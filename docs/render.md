# Render lokal untuk adegan HTML

Dari akar repo, jalankan Python 3.10 atau lebih baru dengan FFmpeg dan FFprobe di PATH. Buat lingkungan Python terpisah untuk proyek. Instal `python -m pip install playwright`, lalu `python -m playwright install chromium`. Jika sudah punya browser, gunakan opsi `--browser` dengan lokasi Chromium.

## Contoh cepat

Salin folder starter ke direktori kerja untuk membuat perubahan. Perintah berikut menggunakan template asli dalam mode baca.

```bash
python skills/produksi-animasi/scripts/render.py skills/bang-animation-flatink/assets/clay-starter --size 360x640 --fps 24 --preview 0 110 210 351 --out output/flat
python skills/produksi-animasi/scripts/render.py skills/bang-animation-roblox/assets/starter --size 360x640 --fps 30 --preview 10 64 103 --out output/blok
python skills/produksi-animasi/scripts/render.py skills/bang-animation-flatink/assets/clay-starter --size 360x640 --fps 24 --frames 24 --out output/coba.mp4
python skills/periksa-animasi/scripts/cek.py output/coba.mp4 --size 360x640 --fps 24 --frames 24 --silent --sheet output/coba.jpg
```

Dua starter ini memakai waktu dan ukuran yang berbeda. Halaman Flatink adalah panduan blocking dengan warna datar. Contoh Bang Animation Roblox memeragakan tokoh menembus lantai sebagai bagian aksi. Periksa tumbukan yang tidak disengaja di luar aksi itu. Pratinjau resolusi rendah boleh mengurangi resolusi bayangan. Periksa lagi beberapa frame pada ukuran akhir.

## Proyek sendiri

Simpan `index.html` dan aset relatif di folder khusus `local/film`. Server hanya mendengarkan di loopback. Jangan letakkan rahasia di situ. Hindari URL eksternal yang bisa berubah. Untuk 100 detik penuh pada 30 fps gunakan 3.000 frame. Ini memerlukan adegan dan audio sepanjang 100 detik.

```bash
python skills/produksi-animasi/scripts/render.py local/film --fps 30 --size 1080x1920 --preview 0 300 1499 2999 --out output/tes
python skills/produksi-animasi/scripts/render.py local/film --fps 30 --size 1080x1920 --frames 3000 --audio local/audio_master.wav --out output/film.mp4
python skills/periksa-animasi/scripts/cek.py output/film.mp4 --fps 30 --size 1080x1920 --frames 3000 --sheet output/film.jpg
```

Renderer membaca halaman pada setiap waktu absolut, menyalurkan PNG langsung ke FFmpeg dan menghitung ulang frame sebelum memberi nama akhir MP4. Kodek bawaan libx264 CRF 18, yuv420p. Audio opsional dikodekan ke AAC. Durasi disesuaikan ke panjang video dengan hening atau pemotongan. Periksa titik akhir dialog sebelumnya. Gunakan `--start 1500 --frames 1500` untuk separuh kedua. Untuk gabungan panjang, render segmen tanpa audio dengan dimensi dan FPS sama, lalu satukan dengan master tunggal. Dalam folder output buat `daftar.txt` berisi baris `file 'awal.mp4'` dan `file 'akhir.mp4'` secara berurutan.

```bash
ffmpeg -n -f concat -safe 1 -i output/daftar.txt -i local/audio_master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart output/gabungan.mp4
```

Jangan gunakan waktu lokal yang dimulai ulang untuk bagian kedua. Lihat tiga frame di kedua sisi sambungan. Periksa lagi gabungan dengan alat QC dan bandingkan durasi tiap stream.
