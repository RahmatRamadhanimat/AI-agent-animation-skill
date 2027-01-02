# AI Agent Animation Skill

Buat naskah, atur akting tokoh, bangun adegan 2D atau 3D, lalu periksa hasil render. Koleksi ini berisi **45 skill dan 1 nama alternatif**. Panduan masuk dan deskripsi skill ditulis dalam Bahasa Indonesia. Sebagian referensi teknis dari proyek asal tetap berbahasa Inggris.

![Jalu dan Nara menyaksikan es batu raksasa jatuh ke meja di Kedai Sore](docs/render-es-batu.png)

*Cuplikan render [Es Batu Satu Aja](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v2.3.0/docs/es-v23.mp4) saat es batu mendarat di meja.* · [Kode adegan](examples/v23)

[Animasi karakter](#contoh-animasi-karakter) · [14 gaya lain](#gaya-lain) · [Kode 17 contoh](examples/gaya)

[Mulai dengan agen](AGENTS.md) · [Panduan render lokal](docs/render.md) · [Contoh naskah](examples/warung.json) · [Sumber dan lisensi](SUMBER.md)

## V4.5 · Satu tokoh, lima tampilan

Jalu bisa memakai gogel saat menjadi perakit voxel dan headphone saat bergaya Cartoon World. Simpan pilihannya sekali, lalu gunakan lagi di episode berikutnya. Tersedia **10 desain awal** dengan pilihan mata, rambut, busana, aksesori, warna dan bentuk tubuh.

[![Reaksi Jalu dalam lima gaya dengan satu trek dialog](docs/kreator-v450.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v4.5.0/docs/kreator-v450.mp4)

**[Tonton 4 detik](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v4.5.0/docs/kreator-v450.mp4)** · [Proyek Jalu dan Nara](examples/studio/Lima-Tampilan.json) · [Gunakan dengan agen atau Studio](docs/v45.md) · [Koleksi desain](skills/character-dna/scripts/variasi.mjs)

## V4.4 · Dua postur, satu cangkir

**Bagaimana Jalu menerima kopi dari Nara kalau panjang lengan mereka berbeda?** Pilih profil tubuh per tokoh. Gerak langkah dan jangkauan tangan mengikuti ukuran baru. Lihat F15 untuk jabat tangan, F67 saat Nara mengambil cangkir dan F94 saat Jalu menerimanya.

[![Jalu menerima cangkir dari Nara dalam gaya Cartoon World](docs/rig-v440.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v4.4.0/docs/rig-v440.mp4)

**[Tonton 7,5 detik](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v4.4.0/docs/rig-v440.mp4)** · [Proyek untuk diedit](examples/studio/Dua-Postur.json) · [Panduan rig dan gerak](docs/v44.md) · [Kode adaptor](skills/natural-motion/scripts/adaptor.mjs)

Agen dapat menggunakan `--rig otomatis` pada contoh V2.2. Di Rex Studio, pilih tokoh lalu buka **Character Creator → Tubuh**. Atur kepala, badan, lengan, kaki dan ayunan. Untuk menjaga tampilan lama, proyek tanpa profil tubuh memakai **Klasik**. Rig eksternal dengan sumbu yang sesuai dapat memakai pemetaan rotasi lewat kode.

## V4.3 · Satu adegan, lima gaya

Bagaimana ekspresi Jalu saat tahu harga kopinya tujuh puluh ribu? Bandingkan **Roblox, Low Poly, Minecraft, Cartoon World dan Flatink**. Lima render ini memakai gerak, kamera dan suara yang sama.

[![Perbandingan ekspresi kaget Jalu dalam lima gaya](docs/gaya-v430.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v4.3.0/docs/gaya-v430.mp4)

**[Tonton 4 detik](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v4.3.0/docs/gaya-v430.mp4)** · [Panduan agen dan batas dukungan](docs/v43.md) · [Modul Three.js](skills/produksi-animasi/scripts/gaya.mjs)

Agen bisa menjalankan contoh Kedai Sore dengan opsi `--gaya` tanpa memasang Studio. Untuk proyek `rex-1`, pilih **Efek → Gaya visual** atau buat salinan dengan `node tools/gaya.mjs examples/studio/Salam-dan-Kopi.json variasi`. Lima gaya ini menggunakan rig dasar yang sama. Set dan properti tetap mengikuti geometri proyek.

## V4.2 · Smart Character Interaction

**Siapa yang memegang cangkir saat Nara menyebut harga kopi?** Buka **Interaksi → Coba demo** di Rex Studio, lalu pilih **Oper · F94**. Kedua tangan menyentuh cangkir pada frame yang sama. Jalu menerima kopi dan Nara menarik tangannya.

![Panel Interaksi dengan kontak telapak Nara dan Jalu di frame 94](docs/studio-v420.jpg)

**[Tonton hasil render (7,5 detik)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v4.2.0/docs/interaksi-v420.mp4)** · [Demo Jalu dan Nara](examples/studio/Salam-dan-Kopi.json) · [Latihan satu tokoh](examples/studio/Nara-Mengambil-Kopi.json) · [Panduan Interaksi](studio/README.md#smart-character-interaction-v42)

Atur jabat tangan, pengambilan benda dan serah terima. Editor memeriksa jangkauan, konflik tangan dan benturan di sepanjang gerakan. Sesuaikan posisi bahu atau benda jika ada peringatan. Periksa juga [kamera dialog](studio/README.md#smart-cinematic-director-v41) saat tangan berada di depan wajah.

Untuk membuat episode dari naskah, buka **Adegan → Storyboard** dan ikuti [panduan v4.0](studio/README.md#storyboard--episode-builder-v40). Agen AI bisa menulis naskah dan menjalankan [perintah lokal](studio/README.md#jalur-agen-dan-terminal). Dialog baru yang belum direkam tampil sebagai subtitle tanpa suara.

**Mode bawaan tetap AI Agent.** Baca [AGENTS.md](AGENTS.md) atau pilih skill di bawah. Semua perintah lama tetap bisa berjalan tanpa folder `studio/`.

- **AI Agent** — minta agen membuat atau merender adegan langsung dari proyekmu.
- **Studio** — atur karakter, properti, pose, kamera, ekspresi, subtitle dan audio secara visual. Periksa adegan lalu ekspor MP4.
- **Gabungan** — simpan JSON di Studio, minta agen merevisi salinannya, lalu buka hasilnya di Studio.

Untuk mencoba editor, jalankan satu perintah dari akar repositori dengan Python 3.10+.

```bash
python studio/install.py
```

Buka `local/Rex-Studio.html` di browser modern dengan WebGL2. Contoh 3D sudah berisi empat rekaman dialog. Editor bekerja luring dalam format 16:9, 9:16, 1:1 dan 4:5 pada 24 fps. Ekspor di browser bergantung pada dukungan WebCodecs. Jalur FFmpeg tersedia terpisah.

## V2.9 · Interaksi dunia 3D

![Jalu bangun, meninggalkan kos, naik tangga dan mengemudi ke Warung Sari](docs/telat-v29.jpg)

**[Tonton Telat Lagi!](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v2.9.0/docs/telat-v29.mp4)** · [Panduan interaktif](docs/v29.md) · [Skill world-interaction](skills/world-interaction/SKILL.md) · [Kode](examples/v29)

Jalu bangun pukul 07.30 dan buru-buru ke warung. Coba tiga mode dalam satu HTML. **Film** memutar adegan 11 detik. Di **Kamar**, buka pintu, jendela dan laci, atau nyalakan lampu. Pilih **Kemudikan** untuk menyetir mobil dengan tombol panah atau kontrol sentuh.

Gunakan Python 3.10+ dari akar repositori. Buka hasilnya di browser dengan WebGL2 dan dukungan import map.

```bash
python tools/demo_v29.py --html local/Telat-Lagi.html
```

## V2.8 · Fisika karakter

![Jalu mengambil bola, melompat dan terkena bola pantul di Gang Melati](docs/bola-v28.jpg)

**[Tonton Bola Balik dengan suara](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v2.8.0/docs/bola-v28.mp4)** · [Panduan](docs/v28.md) · [Skill character-physics](skills/character-physics/SKILL.md) · [Kode adegan](examples/v28)

Jalu mengambil bola, melompati palang lalu melempar ke papan. Saat bola berbalik, tubuhnya terpental. Modul ini menambahkan siku dan lutut pada salinan rig, menjaga titik pijak dan menghitung respons jatuh dari samping. Skrip palang memperlihatkan bagaimana posisi penghalang menentukan apakah Jalu tersandung.

Dengan Python 3.10+ dan Node.js 18+, jalankan dari akar repositori.

```bash
python tools/demo_v28.py
node local/demo-v28/palang.mjs
python -m http.server 8765 --bind 127.0.0.1 --directory local/demo-v28
```

Buka [demo WebGL2](http://127.0.0.1:8765/) lalu pilih **Putar dengan efek suara**.

## V2.7 · Pustaka aset Gang Melati

![Katalog Gang Melati dengan enam kategori dan dua puluh entri](docs/aset-v27.jpg)

**[Tonton tur 8 detik](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v2.7.0/docs/gang-v27.mp4)** · [Panduan galeri dan episode lanjutan](docs/v27.md) · [Skill asset-library](skills/asset-library/SKILL.md) · [Denah contoh](examples/v27/gang.json)

Jalu memakai hoodie nila dan Nara tetap berkacamata di depan Warung Sari. Ganti palet pakaian, pindahkan termos ke rak, atau ubah warna skuter lewat JSON. Kunci sumber membantu memeriksa apakah model dan rig masih sama saat membuat episode baru.

Buat satu berkas HTML dengan Python 3.10+ dan Node.js 18+ dari akar repositori.

```bash
python tools/galeri_v27.py --out local/Gang-Melati.html
```

Buka berkas di browser dengan WebGL2. Pilih tur atau putar satu model. Jika browser membatasi berkas lokal, gunakan [versi folder](docs/v27.md#coba-galeri).

## V2.6 · Kamera dialog, akting dan pencahayaan

![Dua versi Kopi Bikin Melek pada tiga momen yang sama. V2.2 di atas dan V2.6 di bawah](docs/kopi-v26.jpg)

**[Tonton versi baru](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v2.6.0/docs/kopi-v26.mp4)** · [Versi awal](docs/kopi-v22.mp4) · [Panduan dan cara membandingkan](docs/v26.md) · [Sumber](examples/v26)

Jalu memesan kopi yang bikin melek. Kamera sudah beralih ke Nara sebelum Jalu selesai bicara. Nara mengangkat papan harga. Cahaya berubah dingin, mata Jalu membesar dan bahunya tersentak. Kedua versi memakai empat dialog, rig dan audio yang sama.

| Skill | Hasil |
|---|---|
| [cinematic-director](skills/cinematic-director/SKILL.md) | Susun pergantian kamera dari waktu dialog dengan pilihan menyorot pendengar. |
| [emotional-acting](skills/emotional-acting/SKILL.md) | Gerakkan alis, mata, leher dan bahu bertahap. Pertahankan pegangan properti saat lengan bergerak. |
| [mood-lighting](skills/mood-lighting/SKILL.md) | Transisikan warna, intensitas lampu dan eksposur mengikuti momen cerita. |

Gunakan Python 3.10+, NumPy dan Node.js 18+ dari akar repositori.

```bash
python tools/demo_v26.py
python -m http.server 8765 --bind 127.0.0.1 --directory local/demo-v26
```

Buka [demo lokal](http://127.0.0.1:8765/) dengan WebGL2 dan pilih **Putar dengan suara**.

## V2.5 · Alur dan ingatan antarepisode

![Papan episode Kedai Sore dan ingatan Jalu setelah episode kedua](docs/seri-v25.jpg)

Jalu mematahkan ujung es supaya muat dalam gelas. Mesin kasir langsung mencetak struk kedua. Nara sudah tahu aturannya. Kapan Jalu boleh tahu?

| Skill | Kapan dipakai |
|---|---|
| [story-intelligence](skills/story-intelligence/SKILL.md) | Hubungkan tujuan, keputusan dan akibat. Temukan cabang cerita yang terputus sebelum penutup. |
| [series-memory](skills/series-memory/SKILL.md) | Bawa riwayat tokoh, hubungan, properti dan pertanyaan terbuka ke episode berikutnya atau agen lain. |
| [continuity-guard](skills/continuity-guard/SKILL.md) | Uji draf terhadap informasi yang diketahui tokoh, motivasi dan kondisi terakhir yang sudah tercatat. |

Coba dua episode contoh dan satu draf dengan Python 3.10+. Buka `output/serial/papan.html`, lalu pilih episode dan sudut pandang. Data berasal dari anotasi naskah yang disimpan di proyek.

```bash
python tools/seri.py examples/v25/kedai --draf examples/v25/lanjutan.json --out output/serial
```

[Panduan V2.5 dan contoh konflik](docs/v25.md) · [Sumber cerita](examples/v25/kedai) · [Draf berikutnya](examples/v25/lanjutan.json)

## V2.4 · Audit otomatis, koreksi dan render ulang per shot

![Perbandingan kamera portal dan posisi subtitle sebelum dan sesudah koreksi](docs/qc-v24.jpg)

**[Tonton hasil koreksi](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v2.4.0/docs/es-v24.mp4)** · [Panduan dan hasil uji](docs/v24.md) · [Rencana enam shot](examples/v24/shot.json)

Dalam uji ini, kamera sengaja didekatkan saat portal muncul. Kaki tokoh keluar dari gambar dan subtitle terlalu rendah untuk margin yang dipilih. Setelah koreksi, seluruh 204 frame memenuhi batas untuk subjek yang ditandai. Ketika zoom shot terakhir direvisi, alat menggambar ulang 14 frame dan memakai kembali 190 frame lainnya.

| Skill | Fungsi |
|---|---|
| [auto-qc](skills/auto-qc/SKILL.md) | Periksa batas subjek, subtitle, benturan dan objek hilang. Tandai rentang video hitam atau hampir diam. |
| [auto-fix](skills/auto-fix/SKILL.md) | Sesuaikan zoom dan tinggi subtitle per shot. Cari posisi aman untuk perabot yang dipilih di salinan denah. |
| [render-optimizer](skills/render-optimizer/SKILL.md) | Simpan PNG yang sudah dibuat, pulihkan frame rusak dan susun ulang MP4 tanpa menimpa ekspor lama. |

Setelah [menyiapkan dependensi](docs/v24.md), jalankan dari akar repositori.

```bash
python tools/demo_v24.py
python tools/qc_v24.py local/demo-v24 --fix --render --preview 39 82 --out output/es-24
```

Untuk memeriksa MP4 yang sudah jadi, jalankan `python skills/auto-qc/scripts/gambar.py film.mp4`. Koreksi kamera memerlukan akses ke sumber adegan dan data objek.

## V2.3 · Dunia 3D, benturan dan efek visual

![Jalu meminta satu es batu dan sebuah portal menjatuhkannya di meja](docs/es-v23.jpg)

**[Tonton Es Batu Satu Aja](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v2.3.0/docs/es-v23.mp4)** · [Cara menjalankan dan menguji](docs/v23.md) · [Sumber demo](examples/v23)

| Skill | Kapan dipakai |
|---|---|
| [world-builder](skills/world-builder/SKILL.md) | Saat toko terlihat kosong, letak properti bertabrakan atau jalur tokoh terhalang. |
| [collision-guard](skills/collision-guard/SKILL.md) | Saat properti jatuh, memantul, menembus dinding tipis atau mengenai tepi meja. |
| [advanced-vfx](skills/advanced-vfx/SKILL.md) | Saat portal, serpihan, getaran kamera dan suara perlu mengikuti waktu kontak yang sama. |

Demo 8,5 detik ini memakai Jalu dan Nara dari versi sebelumnya. Jalankan dari akar repo dengan Python 3.10+, NumPy dan Node.js 18+.

```bash
python tools/demo_v23.py
python -m http.server 8765 --bind 127.0.0.1 --directory local/demo-v23
```

Buka [demo lokal](http://127.0.0.1:8765/) dan pilih **Putar dengan suara**. [Audit browser](tools/cek_v23.py) memeriksa kotak batas setiap pose dan menguji pemutaran ulang frame benturan.

## V2.2 · Suara dan ekspresi

![Jalu memesan kopi, mendengar harga dan langsung terbelalak](docs/kopi-v22.jpg)

**[Tonton Kopi Bikin Melek](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v2.2.0/docs/kopi-v22.mp4)** · [Panduan dan perintah](docs/v22.md) · [Dialog dan klip](examples/v22)

Jalu minta kopi supaya matanya melek. Nara cukup menyebut harganya. Demo 7,5 detik ini memakai dua suara sintetis Indonesia, empat baris dialog dan ekspresi yang mengikuti reaksi masing-masing tokoh.

| Skill | Fungsi |
|---|---|
| [voice-dna](skills/voice-dna/SKILL.md) | Bandingkan konfigurasi pemeran, acuan, nada dan volume antarepisode |
| [indonesian-voice-director](skills/indonesian-voice-director/SKILL.md) | Pisahkan teks layar dari pelafalan, atur tempo dan arahan akting |
| [auto-lipsync](skills/auto-lipsync/SKILL.md) | Susun WAV, SRT dan bentuk mulut per frame dari audio tokoh |
| [facial-expression](skills/facial-expression/SKILL.md) | Gerakkan mata, alis dan bibir tanpa membuat pendengar ikut bicara |

Dari akar repo, gunakan Python 3.10+ dan NumPy untuk membuat demo lokal. Semua take sudah tersedia. Tidak ada panggilan layanan suara saat membuat ulang demo.

```bash
python -m pip install numpy
python tools/demo_v22.py
python -m http.server 8765 --bind 127.0.0.1 --directory local/demo-v22
```

Buka [demo lokal](http://127.0.0.1:8765/) di browser dengan WebGL2 dan pilih **Putar dengan suara**. Lihat [panduan V2.2](docs/v22.md) untuk versi otomatis tanpa koreksi manual dan ekspor MP4.

## V2.1 · Karakter, gerakan, dan kamera

![Jalu dan Nara bertemu di Kedai Sore](docs/kedai-v21.jpg)

**[Unduh demo Kedai Sore](docs/kedai-v21.mp4)** · [Jalankan dari kode](docs/v21.md) · [Lihat sumber adegan](examples/v21/adegan.mjs)

Jalu masuk kedai dan menyapa. Nara menoleh, terkejut, lalu membalas sapaan. Lima pengambilan gambar dalam enam detik memperlihatkan tiga skill baru bekerja bersama.

| Skill | Pakai ketika | Alat yang disertakan |
|---|---|---|
| [character-dna](skills/character-dna/SKILL.md) | Tokoh kembali untuk episode berikutnya | Profil JSON, pembuat avatar, dan pembanding identitas serta berkas rig |
| [natural-motion](skills/natural-motion/SKILL.md) | Kaki meluncur, gestur terasa kaku, atau properti berpindah tangan | Langkah jalan dan lari, napas, menoleh, pose duduk, lambaian dan pengikat benda |
| [cinematic-camera](skills/cinematic-camera/SKILL.md) | Tokoh terus menghadap lensa atau arah pandangan membingungkan | Kamera berdua, sudut lewat bahu, reaksi, gerak kamera, fokus dan pemeriksaan sisi sumbu |

## Coba dalam satu menit

Buka folder proyek di agen yang dapat membaca Markdown. Arahkan agen ke [AGENTS.md](AGENTS.md) atau langsung ke file `SKILL.md` yang diperlukan. Untuk mencoba alat perencanaan, cukup gunakan Python 3.10+.

```bash
git clone https://github.com/RahmatRamadhanimat/AI-agent-animation-skill.git
cd AI-agent-animation-skill
python tools/skills.py list
python skills/bang-story/scripts/rencana.py examples/warung.json --out output/rencana
```

Buka `output/rencana/shot.csv`, `dialog.srt` dan `sampel.json`. Contoh ini membagi komedi **Kipas Angin Warung** menjadi tiga pengambilan gambar sepanjang delapan detik. Gambar di atas berasal dari demo terpisah berdurasi lima detik.

### Contoh instruksi untuk agen

> Baca AGENTS.md. Buat komedi vertikal 20 detik, 30 fps. Pembeli minta kipas dinyalakan. Semua benda di warung ikut terbang, kecuali satu bungkus kerupuk. Penjual tetap tenang. Pakai bang-story dan bang-animation-roblox. Arahkan mata tokoh ke lawan bicara. Tunjukkan reaksi penjual sebelum kalimat terakhir. Render contoh tiap adegan, periksa kontak tangan serta batas subtitle, lalu ekspor MP4 dan lembar kontak.

Agen yang bisa menjalankan perintah dapat mengerjakan render bila dependensi tersedia. Untuk agen yang hanya bisa membaca teks, lampirkan panduan skill dan minta naskah, kode, atau daftar perintah yang dapat dijalankan di komputer sendiri.

> Untuk revisi episode, baca character-dna, natural-motion dan cinematic-camera. Periksa profil tokoh dari episode sebelumnya, pertahankan rig, lalu susun adegan percakapan yang memperlihatkan pendengar bereaksi. Uji frame sebelum dan sesudah kontak tangan ke gelas serta kedua sisi pergantian kamera.

### Pemasangan opsional

Jika agen mendukung folder skill, pilih lokasi yang dikenali agen tersebut. Contoh berikut menggunakan `.agents/skills` di proyek saat ini. Jalankan baris kedua setelah memeriksa rencana pada baris pertama.

```bash
python tools/skills.py link produksi-animasi bang-story story-intelligence series-memory continuity-guard bang-animation-roblox character-dna natural-motion cinematic-camera cinematic-director emotional-acting mood-lighting voice-dna indonesian-voice-director auto-lipsync facial-expression world-builder collision-guard advanced-vfx auto-qc auto-fix render-optimizer periksa-animasi --dest .agents/skills --dry-run
python tools/skills.py link produksi-animasi bang-story story-intelligence series-memory continuity-guard bang-animation-roblox character-dna natural-motion cinematic-camera cinematic-director emotional-acting mood-lighting voice-dna indonesian-voice-director auto-lipsync facial-expression world-builder collision-guard advanced-vfx auto-qc auto-fix render-optimizer periksa-animasi --dest .agents/skills
```

Tanpa nama skill, perintah `link` memilih seluruh koleksi. Alat membuat tautan simbolis, melewati lokasi yang sudah terisi, dan mempertahankan referensi ke `kit/`. Simpan folder sumber di tempatnya. Jika sistem membatasi tautan, langsung gunakan file Markdown. Pada Bash, `./install.sh` menampilkan katalog. Folder `.claude-plugin` hanya diperlukan untuk integrasi opsional dengan Claude Code.

## Pilih alur kerja

| Kebutuhan | Skill | Hasil |
|---|---|---|
| Produksi satu video atau seri | [produksi-animasi](skills/produksi-animasi/SKILL.md) | Alur dari ide hingga ekspor, kontinuitas karakter dan kamera |
| Cerita, dialog, dan ritme | [bang-story](skills/bang-story/SKILL.md) | Pembagian adegan, daftar shot, subtitle SRT dan frame uji |
| Film pendek bergaya blok | [roblox](skills/roblox/SKILL.md) | Template animasi pendek dengan HyperFrames |
| Adegan blok dengan kontrol kamera dan waktu | [bang-animation-roblox](skills/bang-animation-roblox/SKILL.md) | Starter Three.js, rig, cahaya, aksi dan efek |
| Kartun tinta datar | [bang-animation-flatink](skills/bang-animation-flatink/SKILL.md) | Storyboard dan simulasi gerak kamera 3D |
| Kartun horizontal | [cartoon-world](skills/cartoon-world/SKILL.md) | Karakter 2D di set 3D dengan Remotion |
| Rig dan pertukaran animasi | [blender-roblox](skills/blender-roblox/SKILL.md) | Pemeriksaan rig di Blender dan koneksi lokal RBXMonkey |
| Dialog Indonesia | [voicestudio](skills/voicestudio/SKILL.md) | Profil pemeran, uji ucapan dan arahan ekspresi |
| Pemeriksaan akhir | [periksa-animasi](skills/periksa-animasi/SKILL.md) | Jumlah frame, durasi audio, lembar kontak dan audit batas dari data adegan |

### Contoh animasi karakter

Ketuk cuplikan untuk menonton video. Tiga contoh pertama memakai [kode galeri](examples/gaya). Bola Balik memakai proyek terpisah.

| [Roblox](skills/roblox/SKILL.md) | [Flatink](skills/bang-animation-flatink/SKILL.md) |
|:---:|:---:|
| [![Anak bertopi kuning melompat di atas bangku kelas saat lantainya berubah menjadi lava](docs/gaya/lava.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/lava.mp4) | [![Kucing oren memiringkan payung merah untuk anak ayam di depan kedai saat hujan](docs/gaya/teduh.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/teduh.mp4) |
| **Lantainya Jadi Lava!** · 4,4 detik | **Teduh Berdua** · 4,4 detik |

[![Anak bertopi biru melompat saat kipas di kedai buah berputar kencang](docs/gaya/warung.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/warung.mp4)

**Kipas Kedai Buah** · [Cartoon World](skills/cartoon-world/SKILL.md) · 5 detik · 1920 × 1080 · 25 fps

[![Jalu terpental ke belakang saat bola yang ia lempar memantul ke wajahnya](docs/render-bola-balik.png)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v2.8.0/docs/bola-v28.mp4)

*Cuplikan render [Bola Balik](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/tags/v2.8.0/docs/bola-v28.mp4) saat Jalu terkena bola pantul.* · [Kode gerak dan benturan](examples/v28)

### Gaya lain

Ketuk gambar untuk menonton MP4 atau pilih nama gaya untuk membuka panduan skill. Setiap gambar diambil langsung dari video hasil render.

| [Dan Koe](skills/dan-koe/SKILL.md) | [Anthropic](skills/anthropic/SKILL.md) | [Minimalistic Graphics](skills/minimalistic-graphics/SKILL.md) |
|:---:|:---:|:---:|
| [![Garis putih bercabang menjadi ratusan titik terang di atas latar hitam](docs/gaya/cabang.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/cabang.mp4) | [![Penjelajah melintasi permukaan Mars di bawah judul Lebih jauh](docs/gaya/ufuk.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/ufuk.mp4) | [![Bola hitam dikelilingi garis orbit setelah mencapai anak tangga kelima](docs/gaya/tangga.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/tangga.mp4) |
| **Ratusan Jalan** · 4 detik | **Lebih Jauh** · 4,4 detik | **Selangkah Lagi** · 3,8 detik |

| [Zach 3D Films](skills/zach-d-films/SKILL.md) | [Breakdown](skills/breakdown/SKILL.md) | [Vox](skills/vox/SKILL.md) |
|:---:|:---:|:---:|
| [![Bola basket memipih di depan pelindung dada seorang kesatria](docs/gaya/pantul.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/pantul.mp4) | [![Ponsel terurai dengan enam label dari kaca hingga penutup belakang](docs/gaya/ponsel.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/ponsel.mp4) | [![Pesawat kertas mengitari lipatan gunung di atas peta Dataran Tibet](docs/gaya/tibet.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/tibet.mp4) |
| **Bola vs Zirah** · 4,2 detik | **Enam Komponen** · 4,2 detik | **Setinggi Apa Dataran Tibet?** · 4,4 detik |

| [Minecraft](skills/minecraft/SKILL.md) | [Sims](skills/sims/SKILL.md) | [Graph](skills/graph/SKILL.md) |
|:---:|:---:|:---:|
| [![Pondok kayu berjendela terang di lembah berkabut dengan asap dari cerobong](docs/gaya/pondok.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/pondok.mp4) | [![Roti gosong mendarat di kepala penghuni rumah saat dapur terbakar](docs/gaya/roti.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/roti.mp4) | [![Grafik jumlah blok yang telah mendarat saat pondok dibangun](docs/gaya/blok.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/blok.mp4) |
| **Bukan Istana** · 4 detik | **Sarapan Pertama** · 4,4 detik | **166 Blok** · 4 detik |

| [PS2](skills/ps2/SKILL.md) | [Map Route](skills/map-route/SKILL.md) | [Stick Figure](skills/stick-figure/SKILL.md) |
|:---:|:---:|:---:|
| [![Nenek mengemudikan sedan kuning di jalan penuh lampu neon](docs/gaya/nenek.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/nenek.mp4) | [![Rute biru melintasi sungai menuju Kedai Sore di kota miniatur](docs/gaya/rute.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/rute.mp4) | [![Kapten berbaju kuning mengangkat penutup matanya di atas kapal](docs/gaya/kapten.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/kapten.mp4) |
| **Kejar Arisan** · 4,4 detik | **Ke Kedai Sore** · 4 detik | **Cilukba, Kapten!** · 4,2 detik |

| [Low-poly](skills/low-poly/SKILL.md) · 3D retro | [Kurzgesagt](skills/kurzgesagt/SKILL.md) · Vektor 2D |
|:---:|:---:|
| [![Seekor anjing menunggu di peron Shibuya saat salju turun](docs/gaya/peron.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/peron.mp4) | [![Tujuh planet berjajar di antara Bumi dan Bulan saat Bulan berada di titik terjauh](docs/gaya/planet.jpg)](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/raw/refs/heads/main/docs/gaya/planet.mp4) |
| **Masih Menunggu** · 4,8 detik | **Muatkah Tujuh Planet?** · 5 detik |

[Kode dan cara render ulang 14 gaya di atas](examples/gaya) · 1080 × 1920 · 30 fps · Tanpa audio

- **Dunia 3D** · [low-poly](skills/low-poly/SKILL.md) · [minecraft](skills/minecraft/SKILL.md) · [ps2](skills/ps2/SKILL.md) · [sims](skills/sims/SKILL.md) · [map-route](skills/map-route/SKILL.md)
- **Penjelasan visual** · [breakdown](skills/breakdown/SKILL.md) · [kurzgesagt](skills/kurzgesagt/SKILL.md) · [vox](skills/vox/SKILL.md) · [stick-figure](skills/stick-figure/SKILL.md) · [zach-d-films](skills/zach-d-films/SKILL.md) dengan alias [zach-3d-films](skills/zach-3d-films/SKILL.md)
- **Grafik dan animasi minimal** · [graph](skills/graph/SKILL.md) · [dan-koe](skills/dan-koe/SKILL.md) · [anthropic](skills/anthropic/SKILL.md) · [minimalistic-graphics](skills/minimalistic-graphics/SKILL.md)

## Pelajaran dari produksi episode

- **Akting** — tandai posisi pintu, lawan bicara dan benda utama. Gerakkan mata sebelum kepala. Saat seseorang bicara, tunjukkan reaksi pendengar.
- **Karakter berulang** — simpan versi rig, palet, patokan tinggi, profil suara serta contoh tiga emosi. Dengarkan dialog berpasangan supaya aksen dan energi tetap sesuai.
- **Set dan tabrakan** — cek ruangan dari lintasan kamera, termasuk lewat jendela atau pintu terbuka. Tandai persentuhan yang disengaja, lalu periksa benda yang menembus dan kaki yang melayang.
- **Render panjang** — gunakan nomor frame global, waktu absolut dan satu master audio. Periksa sambungan bagian, margin antarmuka ponsel dan perubahan subtitle. Lembar kontak membantu meninjau sampel. Pemeriksaan setiap frame membutuhkan data posisi dari adegan.

## Dependensi sesuai kebutuhan

- **Perencanaan dan katalog** menggunakan pustaka standar Python. Jalankan `python -m unittest discover -s tests -v` untuk menguji alat dasar.
- **V2.1 sampai V2.4 dan V2.6 sampai V2.9** menggunakan Node.js 18+ untuk pemeriksaan profil karakter dan uji modul melalui `node --test tests/v21.test.mjs tests/v22.test.mjs tests/v23.test.mjs tests/v24.test.mjs tests/v26.test.mjs tests/v27.test.mjs tests/v28.test.mjs tests/v29.test.mjs`. Uji WAV dan demo dialog memerlukan NumPy. Pustaka Three.js yang diperlukan demo sudah disertakan.
- **Render HTML** menggunakan Playwright, Chromium, FFmpeg dan FFprobe. Ikuti [contoh perintah lengkap](docs/render.md). Gaya berbasis HyperFrames memiliki langkah penyiapan di masing-masing skill.
- **Cartoon World** memerlukan Node.js, npm dan Chromium. Mulai dengan komposisi `warung` yang memakai bentuk lokal. Dunia lain bisa memerlukan model tambahan.
- **Blender dan suara** memakai aplikasi atau mesin lokal pilihan. Pasang Blender, add-on, Roblox Studio, VoiceStudio atau model suara hanya saat jalurnya dipakai. Lihat [sumber terkunci](SUMBER.md) untuk mengambil kode proyek asal.

Periksa izin penggunaan model, suara dan aset sebelum menerbitkan video. Simpan materi produksi pribadi di `local/` serta hasil ekspor di `output/`. Kedua folder diabaikan Git.
