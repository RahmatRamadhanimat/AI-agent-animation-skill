# Galeri gaya animasi

Kelima contoh memakai template skill di repositori dan teks berbahasa Indonesia. Video vertikal berukuran 1080 × 1920, 30 fps, tanpa audio. Setiap gambar di galeri diambil dari satu frame MP4.

| Adegan | Cara kerja | Bahan |
|---|---|---|
| [Kejar Arisan](../../docs/gaya/nenek.mp4) | Kamera mengikuti sedan nenek yang mengepot di jalan basah, lalu memperlihatkan mobil pengejar menabrak lapak buah. | [Spesifikasi](nenek.json) · [Template PS2](../../skills/ps2/template.html) |
| [Ke Kedai Sore](../../docs/gaya/rute.mp4) | Garis biru melintasi sungai. Kamera menjauh saat pin mendarat agar titik awal dan tujuan terlihat bersama. | [Spesifikasi](rute.json) · [Template Map Route](../../skills/map-route/template.html) |
| [Cilukba, Kapten!](../../docs/gaya/kapten.mp4) | Kapten mengangkat penutup matanya. Tangan mengikuti posisi penutup dan kilau muncul saat mata terlihat. | [Teks dan waktu](kapten.json) · [Kode adegan](kapten.js) · [Rig figur garis](../../skills/stick-figure/engine/template/web/chars.js) |
| [Masih Menunggu](../../docs/gaya/peron.mp4) | Kereta menutup pandangan kamera saat kelopak bunga berganti salju. Three.js merender pada 360 × 640 lalu memperbesar setiap piksel tiga kali. | [Spesifikasi](peron.json) · [Template low-poly](../../skills/low-poly/template.html) |
| [Muatkah Tujuh Planet?](../../docs/gaya/planet.mp4) | GSAP menggerakkan planet berbentuk SVG ke dalam celah antara Bumi dan Bulan. Ukuran planet dihitung dari diameter rata-rata. | [Spesifikasi](planet.json) · [Template vektor](../../skills/kurzgesagt/template.html) |

## Render ulang

Siapkan Python 3.10+, Node.js, FFmpeg dan ffprobe. Jalankan perintah berikut dari akar repositori. Jika kit sudah terpasang, lewati penyiapan kit. Pada Windows gunakan `kit/setup.ps1` sebagai pengganti `bash kit/setup.sh`.

```bash
bash kit/setup.sh
python -m pip install playwright
python -m playwright install chromium
python examples/gaya/render.py nenek --out output/nenek.mp4
python examples/gaya/render.py rute --out output/rute.mp4
python examples/gaya/render.py kapten --out output/kapten.mp4
python examples/gaya/render.py peron --out output/peron.mp4
python examples/gaya/render.py planet --out output/planet.mp4
```

Untuk memakai instalasi Chromium sendiri, tambahkan `--browser /lokasi/chromium`. Pilih nama keluaran baru untuk setiap render. Skrip [render.py](render.py) memakai pengemas dari kit serta [renderer lokal](../../docs/render.md). Semua aset dibaca secara lokal setelah penyiapan.

Untuk memeriksa pose dan teks sebelum render lengkap, gunakan nomor frame mulai dari nol.

```bash
python examples/gaya/render.py nenek --preview 15 49 87 111 --out output/cek-nenek
python examples/gaya/render.py rute --preview 8 46 85 115 --out output/cek-rute
python examples/gaya/render.py kapten --preview 24 78 91 97 --out output/cek-kapten
python examples/gaya/render.py peron --preview 18 52 98 120 --out output/cek-peron
python examples/gaya/render.py planet --preview 24 52 90 118 --out output/cek-planet
```

## Bereksperimen

- Di [nenek.json](nenek.json), ubah pelat nomor, warna mobil, jumlah bintang dan pesan penutup. Judul bisa memuat hingga 16 karakter.
- Di [rute.json](rute.json), `lang` mengatur bahasa informasi perjalanan dan `overview` mengatur sudut kamera terakhir. Kos Melati dan Kedai Sore berada di kota fiktif. Jarak 2,4 km dan waktu 8 menit adalah data contoh. Mengubah nama tempat tidak mengubah geometri jalan.
- Di [kapten.json](kapten.json), setiap baris teks berisi detik mulai, detik akhir dan kata yang muncul. Gerak tangan di [kapten.js](kapten.js) mulai mengangkat penutup mata pada detik 2,82. Klip ini memakai mesin gambar Stick Figure tanpa model suara.
- Di [peron.json](peron.json), ubah `snow` menjadi `false` agar kelopak bunga tetap berjatuhan setelah kereta lewat. Ubah `sign`, `prev` dan `next` untuk mengganti tulisan di papan stasiun.
- Di [planet.json](planet.json), gunakan `hold` untuk menambah waktu baca dan `bright` untuk mengatur luas sisi terang. Nilai `lang` mengatur bahasa label. Ubah juga teks `lines` dan `tag` jika mengganti bahasa.

**Mengapa ketujuh planet muat?** Pada contoh ini jarak pusat Bumi ke pusat Bulan saat apoge sekitar 406.700 km. Kurangi jari-jari Bumi dan Bulan (6.371 dan 1.737 km) untuk mendapat celah 398.592 km. Jumlah diameter rata-rata tujuh planet lain sekitar 380.010 km, sehingga tersisa sekitar 18.600 km. Perbandingan ini hanya menghitung diameter planet, tanpa cincin Saturnus. Pada jarak rata-rata Bumi–Bulan, celahnya terlalu kecil.

## Mengambil gambar untuk README

Semua cuplikan mempertahankan rasio asli video. Nomor frame dimulai dari nol. Perintah ini mengecilkan ukuran berkas tanpa memangkas gambar.

```bash
ffmpeg -i output/nenek.mp4 -vf "select=eq(n\,111),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/nenek.jpg
ffmpeg -i output/rute.mp4 -vf "select=eq(n\,115),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/rute.jpg
ffmpeg -i output/kapten.mp4 -vf "select=eq(n\,97),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/kapten.jpg
ffmpeg -i output/peron.mp4 -vf "select=eq(n\,108),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/peron.jpg
ffmpeg -i output/planet.mp4 -vf "select=eq(n\,117),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/planet.jpg
```
