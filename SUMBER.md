# Asal komponen dan lisensi

Koleksi ini menggabungkan skill, contoh, alat lokal dan petunjuk integrasi. Gunakan [daftar revisi lengkap](sources.lock.json) untuk memeriksa atau mengambil kode sumber aslinya.

| Proyek asal | Revisi | Isi dalam koleksi | Lisensi sumber |
|---|---|---|---|
| [artemnovitckii/claude-animation-skills](https://github.com/artemnovitckii/claude-animation-skills/tree/e225238a715e5533c0c8f1579eb159a2b849760a) | [`e225238a7`](https://github.com/artemnovitckii/claude-animation-skills/tree/e225238a715e5533c0c8f1579eb159a2b849760a) | 16 entri gaya, template, mesin dan kit. Panduan masuk dan instalasi disesuaikan untuk lintas agen. | [MIT](LICENSE) |
| [bangtutorial/bang-story](https://github.com/bangtutorial/bang-story/tree/c71651adacc724d74ef26a59c4a2183d93b29784) | [`c71651ada`](https://github.com/bangtutorial/bang-story/tree/c71651adacc724d74ef26a59c4a2183d93b29784) | Empat panduan kerja produksi dan struktur proyek, dilengkapi pembuat CSV serta SRT. | [MIT](skills/bang-story/LICENSE) |
| [bangtutorial/bang-animation-roblox](https://github.com/bangtutorial/bang-animation-roblox/tree/e5e42a2751c0621ae4592924cb94235378935814) | [`e5e42a275`](https://github.com/bangtutorial/bang-animation-roblox/tree/e5e42a2751c0621ae4592924cb94235378935814) | Starter Three.js, pustaka, referensi dan skrip. Ditambah kendali waktu dari Playwright. | [MIT](skills/bang-animation-roblox/LICENSE) |
| [bangtutorial/bang-animation-flatink](https://github.com/bangtutorial/bang-animation-flatink/tree/5a9a1b34c81afee5796bce37d94e7633271f3a6c) | [`5a9a1b34c`](https://github.com/bangtutorial/bang-animation-flatink/tree/5a9a1b34c81afee5796bce37d94e7633271f3a6c) | Panduan, contoh, alat dan starter simulasi kamera dengan kendali waktu. | [MIT](skills/bang-animation-flatink/LICENSE) |
| [Cautioned/Blender-Animations-Plugin](https://github.com/Cautioned/Blender-Animations-Plugin/tree/48a1ea03e3d737068c6a53abb83bb8dd638f3ac7) | [`48a1ea03e`](https://github.com/Cautioned/Blender-Animations-Plugin/tree/48a1ea03e3d737068c6a53abb83bb8dd638f3ac7) | Integrasi RBXMonkey, audit rig dan klien lokal untuk ekspor. Add-on asli dipasang terpisah. | [GPL-3.0](skills/blender-roblox/LICENSE) |
| [debpalash/VoiceStudio](https://github.com/debpalash/VoiceStudio/tree/7c1559f5e0490b077677e19dde9fa9d33a705d8f) | [`7c1559f5e`](https://github.com/debpalash/VoiceStudio/tree/7c1559f5e0490b077677e19dde9fa9d33a705d8f) | Referensi API yang diadaptasi, klien loopback, jalur GGUF dan arahan dialog. Aplikasi dan model dipasang terpisah. | [AGPL-3.0](skills/voicestudio/LICENSE) |

- [Lisensi MIT di akar](LICENSE) mempertahankan hak cipta Artem Novitckii. Tiga komponen Bang Tutorial mempertahankan lisensi masing-masing. Lihat juga lisensi Three.js pada [starter blok](skills/bang-animation-roblox/assets/starter/lib/three/LICENSE) dan [starter Flatink](skills/bang-animation-flatink/assets/clay-starter/lib/LICENSE) serta [OFL untuk huruf](skills/bang-animation-roblox/assets/starter/lib/fonts/license/OFL.txt).
- Mesin [Cartoon World](skills/cartoon-world/SKILL.md) berasal dari paket `cartoon-world-1.1.zip`, bagian [mesin MIT karya Mr omi](skills/cartoon-world/engine/LICENSE-MIT.txt). Komposisi warung ditambahkan untuk koleksi ini. Lisensi Remotion dan model eksternal perlu diperiksa secara terpisah.
- Integrasi Blender memakai antarmuka lokal RBXMonkey. Kode add-on lengkap tersedia pada revisi yang ditautkan. [Pemberitahuan VoiceStudio](skills/voicestudio/LICENSE-NOTICE.md) memuat hak cipta Palash Debnath dan kontributor serta ketentuan penggunaan komponen pihak ketiga. Tautan pemberitahuan disesuaikan ke revisi asal. Panduan API di folder VoiceStudio tetap mengikuti AGPL-3.0-only.
- Lisensi komponen sumber tetap berlaku secara individual. Periksa juga izin aset, fon, suara acuan, pustaka, model dan layanan yang dipilih untuk proyek produksi.

## Mengambil sumber lengkap bila diperlukan

```bash
python tools/sumber.py
python tools/sumber.py blender-roblox
```

Perintah pertama menampilkan enam nama. Perintah kedua mengambil satu revisi Git ke `local/sumber/blender-roblox`. Ganti nama terakhir untuk memilih sumber lain. Tujuan yang sudah ada dilindungi. Alat ini memerlukan Git serta koneksi ke GitHub dan hanya mengambil kode. Ikuti petunjuk proyek asal untuk memasang aplikasi atau model. Git LFS dan submodul tambahan mungkin diperlukan oleh proyek tertentu.

## Materi V2.2

Klip dalam [contoh V2.2](examples/v22/clips) ialah dialog sintetis orisinal Jalu dan Nara. Proses menggunakan [OmniVoice](https://github.com/k2-fsa/OmniVoice), [bobot GGUF](https://huggingface.co/Serveurperso/OmniVoice-GGUF) dan [jalur mesin VoiceStudio](https://github.com/debpalash/VoiceStudio/blob/7c1559f5e0490b077677e19dde9fa9d33a705d8f/docs/engines/omnivoice-gguf.md). Lihat [proses dan batas penggunaan](docs/v22.md). Bobot model, mesin sintesis dan materi suara pribadi tidak disertakan.

## Materi V2.3

[Es Batu Satu Aja](docs/v23.md) memakai karakter demo V2.1 dan dua [dialog sintetis baru](examples/v23/clips). Acuan suara berasal dari klip sintetis V2.2 di atas. [Profil pemeran](examples/v23/pemeran.json) mencatat mesin, parameter dan sidik berkas acuan. Efek suara portal, es dan meja dibuat dengan [sintesis lokal](skills/advanced-vfx/scripts/dentum.py). Set dan simulasi dibuat untuk koleksi ini dengan pustaka Three.js dari starter blok.

## Materi V2.4

[Demo koreksi](docs/v24.md) memakai ulang karakter, set, dialog sintetis dan efek dari Es Batu Satu Aja V2.3. Perbandingan diambil dari [rencana shot pengujian](examples/v24/shot.json) dan hasil koreksi di Chromium. Kode pemeriksa kamera, perbaikan dan cache ditambahkan untuk koleksi ini.

## Materi V2.5

[Contoh serial Kedai Sore](examples/v25/kedai) memakai dialog dan karakter sintetis demo V2.3 untuk episode pembuka. Tujuan tokoh, aturan harga, episode lanjutan, draf dan contoh konflik ditulis untuk demonstrasi V2.5. Papan penulis menggunakan HTML, CSS, SVG dan JavaScript lokal. Episode kedua dan draf ketiga tersedia sebagai naskah dan rencana produksi.

## Materi V2.6

[Kopi Bikin Melek V2.6](docs/v26.md) menggunakan kembali profil dan set V2.1 serta empat rekaman sintetis, penanda bentuk mulut dan dialog V2.2. Arahan kamera, animasi papan harga, respons tubuh dan pengaturan warna dibuat untuk versi ini. Alat perbandingan menggabungkan video V2.2 dan V2.6 dengan satu jalur audio.

## Materi V2.7

[Gang Melati](docs/v27.md) memakai profil Jalu dan Nara dari V2.1 serta rig, tekstur prosedural dan Three.js dari starter Bang Tutorial. Bentuk kendaraan, bangunan, perabot, lingkungan dan properti dibuat dengan kode untuk koleksi ini. Galeri HTML menyertakan lisensi Bang Tutorial dan Three.js di elemen `template#lisensi`. Tidak ada unduhan model, rekaman suara atau musik untuk tur ini.

## Materi V2.8

[Bola Balik](docs/v28.md) menggunakan profil Jalu, rig dan tekstur dari starter Bang Tutorial, Three.js lokal, serta model Gang Melati V2.7. Adaptor ruas bekerja pada salinan rig saat dijalankan. Simulasi karakter, papan pantul, palang, animasi dan [efek suara sintetis](tools/efek_v28.py) dibuat untuk contoh ini.

## Materi V2.9

[Telat Lagi!](docs/v29.md) memakai Jalu, rig Bang Tutorial, Three.js lokal, aset Gang Melati dan adaptor fisika karakter V2.8. Interior kos, tangga, kendaraan, kontrol, navigasi serta animasi disusun untuk contoh ini. [Suara](tools/efek_v29.py) disintesis lokal. HTML membawa lisensi Three.js dan Bang Tutorial di elemen `template#lisensi`. Galeri V2.7 dan demo V2.9 memakai [pengemas modul yang sama](tools/kemas.py).

## Rex Studio V3.0

Editor mengemas rig dan pustaka Three.js dari starter Bang, contoh kedai V2.1 serta empat rekaman demo V2.2 yang sudah ada di repositori. Komponen tambahan [mp4-muxer 5.2.2](https://www.npmjs.com/package/mp4-muxer/v/5.2.2) karya Vanilagy dipakai untuk membungkus keluaran WebCodecs. Salinan modul dan lisensi MIT berada di `studio/vendor/`. HTML mandiri juga menyertakan lisensi pustaka yang dikemas.
