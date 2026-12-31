# Galeri gaya animasi

Kedua contoh ini memakai template skill di repositori, dengan teks Bahasa Indonesia. Video vertikal berukuran 1080 × 1920, 30 fps, tanpa audio. Setiap gambar di galeri diambil dari satu frame MP4.

| Adegan | Cara kerja | Bahan |
|---|---|---|
| [Masih Menunggu](../../docs/gaya/peron.mp4) | Kereta menutup pandangan kamera saat kelopak bunga berganti salju. Three.js merender pada 360 × 640 lalu memperbesar setiap piksel tiga kali. | [Spesifikasi](peron.json) · [Template low-poly](../../skills/low-poly/template.html) |
| [Muatkah Tujuh Planet?](../../docs/gaya/planet.mp4) | GSAP menggerakkan planet berbentuk SVG ke dalam celah antara Bumi dan Bulan. Ukuran planet dihitung dari diameter rata-rata. | [Spesifikasi](planet.json) · [Template vektor](../../skills/kurzgesagt/template.html) |

## Render ulang

Siapkan Python 3.10+, Node.js, FFmpeg dan ffprobe. Jalankan perintah berikut dari akar repositori. Jika kit sudah terpasang, lewati penyiapan kit. Pada Windows gunakan `kit/setup.ps1` sebagai pengganti `bash kit/setup.sh`.

```bash
bash kit/setup.sh
python -m pip install playwright
python -m playwright install chromium
python examples/gaya/render.py peron --out output/peron.mp4
python examples/gaya/render.py planet --out output/planet.mp4
```

Untuk memakai instalasi Chromium sendiri, tambahkan `--browser /lokasi/chromium`. Pilih nama keluaran baru untuk setiap render. Skrip [render.py](render.py) memakai pengemas dari kit serta [renderer lokal](../../docs/render.md). Semua aset dibaca secara lokal setelah penyiapan.

Untuk memeriksa pose dan teks sebelum render lengkap, gunakan nomor frame mulai dari nol.

```bash
python examples/gaya/render.py peron --preview 18 52 98 120 --out output/cek-peron
python examples/gaya/render.py planet --preview 24 52 90 118 --out output/cek-planet
```

## Bereksperimen

- Di [peron.json](peron.json), ubah `snow` menjadi `false` agar kelopak bunga tetap berjatuhan setelah kereta lewat. Ubah `sign`, `prev` dan `next` untuk mengganti tulisan di papan stasiun.
- Di [planet.json](planet.json), gunakan `hold` untuk menambah waktu baca dan `bright` untuk mengatur luas sisi terang. Nilai `lang` mengatur bahasa label. Ubah juga teks `lines` dan `tag` jika mengganti bahasa.

**Mengapa ketujuh planet muat?** Pada contoh ini jarak pusat Bumi ke pusat Bulan saat apoge sekitar 406.700 km. Kurangi jari-jari Bumi dan Bulan (6.371 dan 1.737 km) untuk mendapat celah 398.592 km. Jumlah diameter rata-rata tujuh planet lain sekitar 380.010 km, sehingga tersisa sekitar 18.600 km. Perbandingan ini hanya menghitung diameter planet, tanpa cincin Saturnus. Pada jarak rata-rata Bumi–Bulan, celahnya terlalu kecil.

## Mengambil gambar untuk README

Frame 108 dari **Masih Menunggu** dan frame 117 dari **Muatkah Tujuh Planet?** ditampilkan dengan rasio asli. Nomor frame dimulai dari nol. Perintah ini mengecilkan ukuran berkas tanpa memangkas gambar.

```bash
ffmpeg -i output/peron.mp4 -vf "select=eq(n\,108),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/peron.jpg
ffmpeg -i output/planet.mp4 -vf "select=eq(n\,117),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/planet.jpg
```
