# Galeri gaya animasi

Delapan contoh memakai template skill di repositori dan teks berbahasa Indonesia. Video vertikal berukuran 1080 × 1920, 30 fps, tanpa audio. Setiap gambar di galeri diambil dari satu frame MP4.

| Adegan | Cara kerja | Bahan |
|---|---|---|
| [Bukan Istana](../../docs/gaya/pondok.mp4) | Blok jatuh berurutan dari fondasi hingga cerobong. Di akhir, dua jendela menyala dan asap membubung. | [Spesifikasi](pondok.json) · [Template Minecraft](../../skills/minecraft/template.html) |
| [Sarapan Pertama](../../docs/gaya/roti.mp4) | Pemanggang melontarkan dua lembar roti. Satu mendarat di kepala tokoh saat indikator kebutuhannya anjlok. | [Spesifikasi](roti.json) · [Template Sims](../../skills/sims/template.html) |
| [166 Blok](../../docs/gaya/blok.mp4) | Angka mengikuti ujung garis. Grafik menggunakan jadwal jatuhnya blok di klip Bukan Istana. | [Spesifikasi](blok.json) · [Template Graph](../../skills/graph/template.html) |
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
python examples/gaya/render.py pondok --out output/pondok.mp4
python examples/gaya/render.py roti --out output/roti.mp4
python examples/gaya/render.py blok --out output/blok.mp4
python examples/gaya/render.py nenek --out output/nenek.mp4
python examples/gaya/render.py rute --out output/rute.mp4
python examples/gaya/render.py kapten --out output/kapten.mp4
python examples/gaya/render.py peron --out output/peron.mp4
python examples/gaya/render.py planet --out output/planet.mp4
```

Untuk memakai instalasi Chromium sendiri, tambahkan `--browser /lokasi/chromium`. Pilih nama keluaran baru untuk setiap render. Skrip [render.py](render.py) memakai pengemas dari kit serta [renderer lokal](../../docs/render.md). Semua aset dibaca secara lokal setelah penyiapan.

Untuk memeriksa pose dan teks sebelum render lengkap, gunakan nomor frame mulai dari nol.

```bash
python examples/gaya/render.py pondok --preview 28 61 85 106 --out output/cek-pondok
python examples/gaya/render.py roti --preview 37 74 92 116 --out output/cek-roti
python examples/gaya/render.py blok --preview 18 51 80 108 --out output/cek-blok
python examples/gaya/render.py nenek --preview 15 49 87 111 --out output/cek-nenek
python examples/gaya/render.py rute --preview 8 46 85 115 --out output/cek-rute
python examples/gaya/render.py kapten --preview 24 78 91 97 --out output/cek-kapten
python examples/gaya/render.py peron --preview 18 52 98 120 --out output/cek-peron
python examples/gaya/render.py planet --preview 24 52 90 118 --out output/cek-planet
```

## Bereksperimen

- Di [pondok.json](pondok.json), ubah dua baris tulisan atau pilih `"valley": false` untuk kembali ke padang rumput tanpa bukit, pinus dan jalan setapak.
- Di [roti.json](roti.json), ganti lelucon di `lines`, empat nama kebutuhan di `needs`, warna dinding di `wallpaper` dan kaus di `shirt`.
- Di [blok.json](blok.json), pilih warna garis lewat `accent`. Hapus opsi itu untuk tampilan monokrom. Gunakan `axisLabel` untuk menjelaskan satuan waktu di bawah grafik.
- Di [nenek.json](nenek.json), ubah pelat nomor, warna mobil, jumlah bintang dan pesan penutup. Judul bisa memuat hingga 16 karakter.
- Di [rute.json](rute.json), `lang` mengatur bahasa informasi perjalanan dan `overview` mengatur sudut kamera terakhir. Kos Melati dan Kedai Sore berada di kota fiktif. Jarak 2,4 km dan waktu 8 menit adalah data contoh. Mengubah nama tempat tidak mengubah geometri jalan.
- Di [kapten.json](kapten.json), setiap baris teks berisi detik mulai, detik akhir dan kata yang muncul. Gerak tangan di [kapten.js](kapten.js) mulai mengangkat penutup mata pada detik 2,82. Klip ini memakai mesin gambar Stick Figure tanpa model suara.
- Di [peron.json](peron.json), ubah `snow` menjadi `false` agar kelopak bunga tetap berjatuhan setelah kereta lewat. Ubah `sign`, `prev` dan `next` untuk mengganti tulisan di papan stasiun.
- Di [planet.json](planet.json), gunakan `hold` untuk menambah waktu baca dan `bright` untuk mengatur luas sisi terang. Nilai `lang` mengatur bahasa label. Ubah juga teks `lines` dan `tag` jika mengganti bahasa.

**Mengapa ketujuh planet muat?** Pada contoh ini jarak pusat Bumi ke pusat Bulan saat apoge sekitar 406.700 km. Kurangi jari-jari Bumi dan Bulan (6.371 dan 1.737 km) untuk mendapat celah 398.592 km. Jumlah diameter rata-rata tujuh planet lain sekitar 380.010 km, sehingga tersisa sekitar 18.600 km. Perbandingan ini hanya menghitung diameter planet, tanpa cincin Saturnus. Pada jarak rata-rata Bumi–Bulan, celahnya terlalu kecil.

## Dari pondok ke grafik

Grafik menghitung setiap blok bangunan ketika pertama kali menyentuh posisinya. Pantulan setelah mendarat tidak menambah hitungan. Pohon, bukit, dan jalan setapak termasuk latar. Blok ke-166 mendarat pada detik 2,7 dan sudah tercatat pada sampel terakhir.

| Detik dalam klip pondok | 0 | 0,4 | 0,8 | 1,2 | 1,6 | 2,0 | 2,4 | 2,8 |
|---|---|---|---|---|---|---|---|---|
| Blok terpasang | 0 | 16 | 44 | 68 | 97 | 128 | 163 | 166 |

Garis menginterpolasi delapan sampel. Kecepatan menggambar garis mengikuti animasi grafik. Untuk menghitung ulang setelah mengubah struktur pondok, buka konsol peramban pada halaman render pondok. Elemen kanvas menyimpan detik pendaratan tiap blok.

```js
const waktu = JSON.parse(document.querySelector('#c').dataset.landings)
Array.from({length: 8}, (_, i) => waktu.filter(t => t <= i * 4 / 10).length)
```

## Mengambil gambar untuk README

Semua cuplikan mempertahankan rasio asli video. Nomor frame dimulai dari nol. Perintah ini mengecilkan ukuran berkas tanpa memangkas gambar.

```bash
ffmpeg -i output/pondok.mp4 -vf "select=eq(n\,106),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/pondok.jpg
ffmpeg -i output/roti.mp4 -vf "select=eq(n\,116),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/roti.jpg
ffmpeg -i output/blok.mp4 -vf "select=eq(n\,108),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/blok.jpg
ffmpeg -i output/nenek.mp4 -vf "select=eq(n\,111),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/nenek.jpg
ffmpeg -i output/rute.mp4 -vf "select=eq(n\,115),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/rute.jpg
ffmpeg -i output/kapten.mp4 -vf "select=eq(n\,97),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/kapten.jpg
ffmpeg -i output/peron.mp4 -vf "select=eq(n\,108),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/peron.jpg
ffmpeg -i output/planet.mp4 -vf "select=eq(n\,117),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/planet.jpg
```
