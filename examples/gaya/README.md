# Galeri gaya animasi

Galeri ini berisi 17 klip tanpa audio. Enam belas klip vertikal memakai resolusi 1080 × 1920 pada 30 fps. Kipas Kedai Buah memakai format horizontal 1920 × 1080 pada 25 fps. Setiap gambar di README diambil langsung dari MP4 yang ditautkan.

| Adegan | Cara kerja | Bahan |
|---|---|---|
| [Ratusan Jalan](../../docs/gaya/cabang.mp4) | Satu garis bercabang sembilan tingkat. Baris kedua muncul ketika 256 ujungnya menyala. | [Spesifikasi](cabang.json) · [Template Dan Koe](../../skills/dan-koe/template.html) |
| [Lebih Jauh](../../docs/gaya/ufuk.mp4) | Garis cakrawala tetap di tempat saat pelari, penunggang kuda, kapal dan penjelajah lain bergantian melintasi delapan dunia. | [Spesifikasi](ufuk.json) · [Template Anthropic](../../skills/anthropic/template.html) |
| [Selangkah Lagi](../../docs/gaya/tangga.mp4) | Bola melompat naik. Lingkaran terbuka saat bola mencapai puncak tangga. | [Spesifikasi](tangga.json) · [Template Minimalistic Graphics](../../skills/minimalistic-graphics/template.html) |
| [Lantainya Jadi Lava!](../../docs/gaya/lava.mp4) | Tokoh melompat dari bangku ke meja. Papan di belakangnya bertuliskan larangan melompat. | [Spesifikasi](lava.json) · [Template Roblox](../../skills/roblox/template.html) |
| [Teduh Berdua](../../docs/gaya/teduh.mp4) | Anak ayam berlari mendekat. Kucing bergeser dan memiringkan payung. Kamera perlahan mendekat. | [Waktu gerak](teduh.json) · [Gambar dan animasi Canvas 2D](teduh.js) |
| [Kipas Kedai Buah](../../docs/gaya/warung.mp4) | Saat kipas berputar makin cepat, tokoh dua dimensi melompat di depan kios tiga dimensi. | [Panggung dan tokoh](../../skills/cartoon-world/engine/src/worlds/warung.ts) · [Renderer galeri](../../skills/cartoon-world/engine/src/gallery.ts) |
| [Bola vs Zirah](../../docs/gaya/pantul.mp4) | Kamera berputar ke samping saat bola memipih, lalu mengikuti pantulannya ke arah lensa. | [Waktu teks](pantul.json) · [Adegan](pantul.js) · [Model tokoh](../../skills/zach-d-films/engine/src/human.js) |
| [Enam Komponen](../../docs/gaya/ponsel.mp4) | Ponsel bergeser untuk memberi ruang bagi enam label. Garis penunjuk mengikuti komponen yang bergerak. | [Spesifikasi](ponsel.json) · [Template Breakdown](../../skills/breakdown/template.html) |
| [Setinggi Apa Dataran Tibet?](../../docs/gaya/tibet.mp4) | Kamera mengikuti pesawat kertas. Pegunungan terlipat ke atas dan spidol menyorot kata Tibet. | [Spesifikasi](tibet.json) · [Template Vox](../../skills/vox/template.html) |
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
python examples/gaya/render.py cabang --out output/cabang.mp4
python examples/gaya/render.py ufuk --out output/ufuk.mp4
python examples/gaya/render.py tangga --out output/tangga.mp4
python examples/gaya/render.py lava --out output/lava.mp4
python examples/gaya/render.py teduh --out output/teduh.mp4
python examples/gaya/render.py pantul --out output/pantul.mp4
python examples/gaya/render.py ponsel --out output/ponsel.mp4
python examples/gaya/render.py tibet --out output/tibet.mp4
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
python examples/gaya/render.py cabang --preview 13 48 83 97 --out output/cek-cabang
python examples/gaya/render.py ufuk --preview 9 27 45 57 65 72 79 96 --out output/cek-ufuk
python examples/gaya/render.py tangga --preview 7 49 86 103 --out output/cek-tangga
python examples/gaya/render.py lava --preview 13 48 66 78 93 117 --out output/cek-lava
python examples/gaya/render.py teduh --preview 6 39 63 93 --out output/cek-teduh
python examples/gaya/render.py pantul --preview 8 38 58 73 101 125 --out output/cek-pantul
python examples/gaya/render.py ponsel --preview 12 44 76 114 --out output/cek-ponsel
python examples/gaya/render.py tibet --preview 18 51 69 78 96 120 --out output/cek-tibet
python examples/gaya/render.py pondok --preview 28 61 85 106 --out output/cek-pondok
python examples/gaya/render.py roti --preview 37 74 92 116 --out output/cek-roti
python examples/gaya/render.py blok --preview 18 51 80 108 --out output/cek-blok
python examples/gaya/render.py nenek --preview 15 49 87 111 --out output/cek-nenek
python examples/gaya/render.py rute --preview 8 46 85 115 --out output/cek-rute
python examples/gaya/render.py kapten --preview 24 78 91 97 --out output/cek-kapten
python examples/gaya/render.py peron --preview 18 52 98 120 --out output/cek-peron
python examples/gaya/render.py planet --preview 24 52 90 118 --out output/cek-planet
```

## Render horizontal Cartoon World

Jalankan dari akar repositori setelah menyiapkan Playwright dan FFmpeg. Pasang dependensi mesin Cartoon World sekali saja. Perintah berikut memakai esbuild untuk mengemas adegan Three.js lokal. Kamera dan geraknya sama dengan komposisi [warung](../../skills/cartoon-world/engine/src/worlds/warung.ts) di Remotion. Versi galeri menggambar garis tepi pada balok secara langsung agar lebih ringan. Untuk efek kedalaman bidang dan cahaya tambahan, gunakan [jalur Remotion](../../skills/cartoon-world/SKILL.md).

```bash
npm ci --prefix skills/cartoon-world/engine
npm run check --prefix skills/cartoon-world/engine
python examples/gaya/render.py warung --preview 2 65 118 --out output/cek-warung
python examples/gaya/render.py warung --out output/warung.mp4
```

Untuk membandingkan posisi tokoh pada enam waktu, jalankan `python kit/anim.py sheet output/warung.mp4 output/warung-sheet.jpg 6`. Lembar pratinjau mengikuti rasio video. Garis bantu merah hanya muncul pada klip 9:16.

## Bereksperimen

- Di [cabang.json](cabang.json), atur kedalaman lewat `depth` dan pola lewat `seed`. Di [tangga.json](tangga.json), atur `steps`. Kedua contoh memakai `"mobile": true` untuk mempertebal garis dan memperbesar teks. Durasi mengikuti jumlah tahap.
- Di [ufuk.json](ufuk.json), pertahankan nama dunia dalam bahasa Inggris saat mengubah urutannya. Judul muncul di dunia terakhir. Opsi `compact` mengurangi jumlah sampel pencahayaan menjadi dua untuk latar bergerak dan empat untuk latar diam. Renderer memerlukan WebGL 2.
- Di [lava.json](lava.json), atur tiga bagian teks di `lines`, dua baris papan tulis di `board`, serta warna jaket dan topi di `hoodie` dan `beanie`.
- Di [teduh.json](teduh.json), sesuaikan waktu datangnya anak ayam di `arrival` dan gerak payung di `share`. Keduanya berisi waktu mulai dan selesai dalam detik. `blink` menentukan kapan kucing berkedip dan `push` mengatur seberapa jauh kamera mendekat.

- Di [pantul.json](pantul.json), atur waktu teks dalam detik. Pada [adegan bola](pantul.js), ubah nilai `hit` untuk menggeser waktu benturan. Gerak lambat memperjelas perubahan bentuk bola. Lingkaran merah menandai titik sentuh secara ilustratif.
- Di [ponsel.json](ponsel.json), isi enam pasang nama dan fungsi komponen dari depan ke belakang. Gunakan `"mobile": true` untuk memperbesar huruf dan menggeser kamera saat label muncul. Ponsel ini model skematis.
- Di [tibet.json](tibet.json), sesuaikan judul dan salin kata yang ingin disorot ke `highlight`. Opsi `wide` memperluas pandangan kamera dan mengecilkan label di tepi. Opsi `compact` mengurangi sampel bayangan dan kedalaman bidang, serta merender langsung pada resolusi keluaran.
- Di [pondok.json](pondok.json), ubah dua baris tulisan atau pilih `"valley": false` untuk kembali ke padang rumput tanpa bukit, pinus dan jalan setapak.
- Di [roti.json](roti.json), ganti lelucon di `lines`, empat nama kebutuhan di `needs`, warna dinding di `wallpaper` dan kaus di `shirt`.
- Di [blok.json](blok.json), pilih warna garis lewat `accent`. Hapus opsi itu untuk tampilan monokrom. Gunakan `axisLabel` untuk menjelaskan satuan waktu di bawah grafik.
- Di [nenek.json](nenek.json), ubah pelat nomor, warna mobil, jumlah bintang dan pesan penutup. Judul bisa memuat hingga 16 karakter.
- Di [rute.json](rute.json), `lang` mengatur bahasa informasi perjalanan dan `overview` mengatur sudut kamera terakhir. Kos Melati dan Kedai Sore berada di kota fiktif. Jarak 2,4 km dan waktu 8 menit adalah data contoh. Mengubah nama tempat tidak mengubah geometri jalan.
- Di [kapten.json](kapten.json), setiap baris teks berisi detik mulai, detik akhir dan kata yang muncul. Gerak tangan di [kapten.js](kapten.js) mulai mengangkat penutup mata pada detik 2,82. Klip ini memakai mesin gambar Stick Figure tanpa model suara.
- Di [peron.json](peron.json), ubah `snow` menjadi `false` agar kelopak bunga tetap berjatuhan setelah kereta lewat. Ubah `sign`, `prev` dan `next` untuk mengganti tulisan di papan stasiun.
- Di [planet.json](planet.json), gunakan `hold` untuk menambah waktu baca dan `bright` untuk mengatur luas sisi terang. Nilai `lang` mengatur bahasa label. Ubah juga teks `lines` dan `tag` jika mengganti bahasa.

**Mengapa ketujuh planet muat?** Pada contoh ini jarak pusat Bumi ke pusat Bulan saat apoge sekitar 406.700 km. Kurangi jari-jari Bumi dan Bulan (6.371 dan 1.737 km) untuk mendapat celah 398.592 km. Jumlah diameter rata-rata tujuh planet lain sekitar 380.010 km, sehingga tersisa sekitar 18.600 km. Perbandingan ini hanya menghitung diameter planet, tanpa cincin Saturnus. Pada jarak rata-rata Bumi–Bulan, celahnya terlalu kecil.

## Keterangan peta Tibet

[NASA Earth Observatory](https://science.nasa.gov/earth/earth-observatory/winter-on-the-roof-of-the-world-149356/) mencatat ketinggian rata-rata Dataran Tinggi Qinghai–Tibet sekitar 4.500 meter di atas permukaan laut. Bentuk daratan dan relief memakai [data peta bawaan](../../skills/vox/world.json). Jalur benang merah dan pesawat menggambarkan perjalanan ilustratif. Rute penerbangan sebenarnya bisa berbeda.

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
ffmpeg -i output/cabang.mp4 -vf "select=eq(n\,83),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/cabang.jpg
ffmpeg -i output/ufuk.mp4 -vf "select=eq(n\,96),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/ufuk.jpg
ffmpeg -i output/tangga.mp4 -vf "select=eq(n\,86),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/tangga.jpg
ffmpeg -i output/lava.mp4 -vf "select=eq(n\,78),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/lava.jpg
ffmpeg -i output/teduh.mp4 -vf "select=eq(n\,93),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/teduh.jpg
ffmpeg -i output/warung.mp4 -vf "select=eq(n\,65),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 2 output/warung.jpg
ffmpeg -i output/pantul.mp4 -vf "select=eq(n\,58),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/pantul.jpg
ffmpeg -i output/ponsel.mp4 -vf "select=eq(n\,114),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/ponsel.jpg
ffmpeg -i output/tibet.mp4 -vf "select=eq(n\,120),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/tibet.jpg
ffmpeg -i output/pondok.mp4 -vf "select=eq(n\,106),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/pondok.jpg
ffmpeg -i output/roti.mp4 -vf "select=eq(n\,116),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/roti.jpg
ffmpeg -i output/blok.mp4 -vf "select=eq(n\,108),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/blok.jpg
ffmpeg -i output/nenek.mp4 -vf "select=eq(n\,111),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/nenek.jpg
ffmpeg -i output/rute.mp4 -vf "select=eq(n\,115),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/rute.jpg
ffmpeg -i output/kapten.mp4 -vf "select=eq(n\,97),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/kapten.jpg
ffmpeg -i output/peron.mp4 -vf "select=eq(n\,108),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/peron.jpg
ffmpeg -i output/planet.mp4 -vf "select=eq(n\,117),scale=720:1280:flags=lanczos" -frames:v 1 -q:v 2 output/planet.jpg
```
