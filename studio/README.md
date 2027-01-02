# Rex Studio 4.5

Rex Studio adalah editor lokal untuk adegan 3D bergaya balok. Jika hanya ingin menggunakan skill, ikuti [panduan agen](../AGENTS.md). Folder ini boleh dikeluarkan seluruhnya. Editor menggunakan aset dari repositori saat dikemas. Setelah dikemas, cukup bawa satu HTML.

## Desain tokoh per gaya v4.5

![Pilihan desain Jalu di tab Gaya](../docs/studio-v450.jpg)

Buka [Lima Tampilan](../examples/studio/Lima-Tampilan.json), pilih Jalu lalu buka **Character Creator → Gaya**. Ubah satu tampilan dan pindah ke gaya lain untuk membandingkannya. Pilih **Terapkan ke Adegan** untuk menyimpan perubahan pada tokoh. Gaya proyek hanya ikut berubah jika kotaknya dicentang.

[Panduan dan contoh untuk agen](../docs/v45.md) · [Video lima panel](../docs/kreator-v450.mp4)

## Profil tubuh v4.4

Buka [Dua Postur, Satu Cangkir](../examples/studio/Dua-Postur.json). Pilih Jalu, lalu **Character Creator → Tubuh**. Pilih **Atlet**, **Voxel**, **Mungil**, **Ramping**, **Klasik** atau **Ikuti gaya visual**. Ganti angka untuk menyesuaikan satu bagian tubuh. Klik **Terapkan ke Adegan**. Periksa kontak di F15, F67 dan F94 sebelum menyimpan.

![Pengaturan proporsi tubuh Jalu](../docs/studio-v440.jpg)

[Panduan, API dan batas pemetaan](../docs/v44.md) · [Hasil render](../docs/rig-v440.mp4)

## Gaya visual v4.3

1. Buka **Efek → Gaya visual**. Pilih Roblox, Low Poly, Minecraft, Cartoon World atau Flatink. Geser ke F121 pada demo bawaan untuk melihat reaksi Jalu. Gunakan Undo dan Redo untuk membandingkan.
2. Putar ulang untuk meninjau sudut samping, aksesori dan kontak tangan. Gerak, suara dan kamera mengikuti proyek. Pemeriksaan tabrakan memakai rig dasar. Ilustrasi wajah 2D tetap menggunakan tubuh dan set 3D.
3. Simpan JSON baru lalu ekspor. Pilihan `visualStyle` berlaku untuk seluruh proyek. Versi lama tanpa pilihan gaya terbuka dalam Roblox. Contoh API untuk salinan terpisah adalah `studio.withStyle(studio.project(), 'flatink')`. Panggil `await studio.load(salinan)` untuk menampilkannya.

[Tonton perbandingan](../docs/gaya-v430.mp4) · [Buat perbandingan proyek sendiri](../docs/v43.md) · [Kode pembanding](backend/banding.py)

## Smart Character Interaction v4.2

Buka **Interaksi** di bilah linimasa. Pilih **Coba demo** untuk memuat [Salam dan Secangkir Kopi](../examples/studio/Salam-dan-Kopi.json) sebagai draf terpisah. [Tonton render](../docs/interaksi-v420.mp4) untuk memeriksa gerak dari awal sampai akhir. Contoh berdurasi 180 frame pada 24 fps.

![Pratinjau serah terima di kedai](../docs/studio-v420.jpg)

| Frame | Yang perlu dilihat |
| --- | --- |
| F3–F15 | Jalu mengulurkan tangan kanan. Nara menyambut dengan tangan kiri. Kedua telapak bertemu di F15. |
| F16–F44 | Kedua tangan bergerak bersama, lalu kembali ke posisi semula. |
| F49–F67 | Nara meraih cangkir. Cangkir tetap di atas meja sampai tangannya tiba. |
| F68–F93 | Nara membawa cangkir mendekati Jalu. Ia masih memegang cangkir. |
| F94 | Kedua telapak menyentuh sisi yang berlawanan. Pegangan berpindah ke Jalu. |
| F95–F179 | Tangan Nara mundur. Jalu tetap membawa cangkir. |

### Mengatur gerakan

1. Dekatkan pemeran di editor dan arahkan tubuh mereka ke satu sama lain. Untuk latihan pertama, buka [Nara Mengambil Kopi](../examples/studio/Nara-Mengambil-Kopi.json) lewat ikon folder. Contoh satu tokoh ini tanpa suara. Seret waktu ke F49 dan pilih **Interaksi → Putar**.
2. Klik **Tambah** atau pilih gerakan yang sudah ada. Pilih **Jabat tangan**, **Ambil benda** atau **Serah terima**. Tangan A milik pemeran pertama, tangan B milik lawan main. Kanan dan kiri mengikuti tubuh masing-masing.
3. Untuk benda, pilih cangkir, stoples kerupuk atau termos. Arahkan gagang ke sisi yang bebas. Pastikan benda bisa dijangkau tanpa membuat lengan melalui meja. Gunakan satu benda per rangkaian dalam satu adegan. Panel Fisika tetap tersedia untuk pegangan lama, lemparan atau benda jatuh di luar rangkaian ini.
4. Beri sedikitnya empat frame dari **Mulai** ke sentuhan pertama. Untuk jabat tangan sisakan minimal enam frame hingga **Selesai**. Untuk serah terima sisakan minimal dua belas frame antara **Ambil** dan **Berpindah**. Pegangan bertahan sampai akhir adegan atau akhir proyek jika tanpa storyboard. Setiap gerakan harus berada dalam satu adegan.
5. Gunakan tombol frame di bawah gambar untuk memeriksa kontak. Selisih dalam mm adalah jarak ujung telapak ke titik sasaran pada model. **Periksa dan terapkan** meninjau gerak dan berhenti di masalah pertama. Sesuaikan tangan, waktu atau posisi. **Batal** menjaga proyek lama. Menerapkan demo mengganti proyek aktif. Gunakan **Undo** untuk kembali.
6. Simpan JSON baru. Buka kembali di versi 4.2 atau lebih baru. Jalankan **Periksa** untuk kamera dan sisa adegan. Lihat dari samping untuk menilai siku, arah gagang dan kontak. Ganti sudut jika benda menutupi wajah.

### Batas pemeriksaan

Panjang lengan mengikuti skala tokoh. Studio memutar bahu, siku dan pergelangan memakai inverse kinematics dua ruas. Studio melaporkan kesalahan jangkauan di atas 3 mm saat kontak. Pengukuran benturan memakai kotak pembatas bagian mesh dan toleransi 12 mm. Pemeriksaan ini dapat melewatkan celah kecil atau gerak sangat cepat di antara frame. Jangan mengandalkannya untuk memeriksa jari, tumbukan antarbagian tubuh tokoh yang sama atau dinamika cairan.

Satu tangan tidak dapat menjalankan dua kontak bersamaan. Tangan penerima disiapkan sepuluh frame sebelum perpindahan. Tangan pengirim kembali selama sepuluh frame berikutnya. Lepas pegangan lama dari benda terkait dan matikan simulasi jatuh pada peserta sebelum membuat interaksi. Untuk menghapus pemeran yang masih digunakan, hapus interaksinya dahulu.

### Data interaksi untuk agen

Tambahkan daftar opsional `interactions` ke salinan proyek `rex-1`. Gunakan ID objek yang ada di proyek. Field `left` dan `right` memilih tangan pemeran A dan B. Masing-masing menerima `L` atau `R`. Nomor frame dihitung dari nol.

```json
[
  {"type":"shake","a":"jalu","left":"R","b":"nara","right":"L","start":3,"touch":15,"finish":44},
  {"type":"pass","a":"nara","left":"L","b":"jalu","right":"R","prop":"kopi","start":49,"touch":67,"finish":94}
]
```

Untuk mengambil benda saja, gunakan `{"type":"pickup","a":"nara","left":"L","prop":"kopi","start":49,"touch":67}` pada proyek latihan satu tokoh. Tiga tipe memakai frame absolut. Akhir adegan tidak termasuk dalam rentang kontak.

Setelah `window.isReady`, buka demo dan jalankan `studio.physics(94).interactions` untuk membaca pemegang, posisi telapak, sasaran dan selisih dalam meter. `studio.checkHands()` mengembalikan masalah pertama berupa `{f,message}` atau `null`. Jalankan `studio.qc()` sebelum ekspor. Pastikan lompatan F94 → F15 → F94 menghasilkan gambar yang sama.

```bash
python studio/backend/render.py examples/studio/Salam-dan-Kopi.json --width 1280 --out local/salam.mp4
```

## Smart Cinematic Director v4.1

[Tonton hasil render](../docs/director-v410.mp4) dan [unduh proyek Kopi Sinematik](../examples/studio/Kopi-Sinematik.json). Bandingkan dengan [kamera versi sebelumnya](../docs/episode-v400.mp4). Keduanya memakai naskah, empat rekaman dan durasi yang sama.

![Reaksi Jalu pada F155 dan susunan kamera untuk tiga lokasi](../docs/studio-v410.jpg)

### Dua pilihan kamera pada frame yang sama

![Frame 141. Di atas, Nara masih tampak sedang menyebut harga. Di bawah, kita sudah melihat Jalu mendengar harga itu.](../docs/banding-v410.jpg)

Pada detik 5,875 (F141), Nara masih berbicara. Versi 4.0 memperlihatkan Nara dari balik bahu Jalu. Versi 4.1 beralih ke Jalu agar penonton menangkap reaksinya sebelum ia menjawab.

### Mengarahkan satu percakapan

1. Buka JSON dari ikon folder. Klik **Kamera → Sutradara dialog** lalu pilih **Sinematik cerdas**. Untuk memulai dari TXT, kamu juga bisa memilih gaya ini di **Adegan → Storyboard** sebelum menyusun draf.
2. Di **Cakupan**, pilih **2 · Pesan kopi** atau **Semua pasangan**. Pada proyek storyboard, Studio hanya menyusun ulang adegan dengan tepat dua tokoh terlihat yang sama-sama berbicara. Di adegan lain kamu tetap bisa melihat bidikan aslinya. Untuk proyek satu lokasi tanpa storyboard, pilihan cakupan tidak muncul.
3. Geser ke F130 dan tekan **Putar**. Nara menyebut harga. Di F139 kamera pindah ke Jalu, enam frame sebelum Nara selesai. Jalu mengangkat alis dan sedikit menarik badan ke belakang. Di F150 terdengar “Hah?!”. Perhatikan apakah jeda itu cukup untuk menangkap perubahan ekspresinya.
4. Sesuaikan **Durasi minimum** dan **Antisipasi** dalam frame. Tiga frame setara 0,125 detik pada 24 fps. Untuk jawaban emosional yang berdekatan, kamera bisa beralih saat ucapan sebelumnya masih terdengar. Nilai nol meniadakan peralihan awal yang direncanakan. Dialog yang sangat pendek bisa berbagi bidikan.
5. Pilih **Sisi sumbu** untuk seluruh lingkup, lalu atur **Sudut** dan **Maju (%)** per bidikan. Gerak positif mendekat secara bertahap. Angka negatif menjauhkan kamera. Mengganti cakupan, gaya, sisi atau waktu menyusun ulang draf dan menghapus koreksi bidikan di draf itu.
6. Klik **Batal** untuk kembali atau **Terapkan kamera** untuk mengganti bidikan dalam cakupan. **Undo** memulihkan susunan lama. Teks sumber, waktu suara, pose kunci dan isyarat manual tetap tersimpan. Jalankan **Periksa** dan tinjau hasil terutama saat tokoh berjalan atau membawa benda.

Kamera menjaga sisi sumbu percakapan dan menyisakan ruang di arah tatapan. Pada format vertikal, bahu di depan bisa berada di luar gambar. Isyarat pendengar otomatis berlaku saat tokoh diam, punya pasangan dan tidak sedang menjalankan isyarat akting manual. Matikan **Smart Animation** jika ingin meniadakan reaksi tambahan itu. Pilihan **Sendiri** di panel Akting tetap dihormati.

Pisahkan ucapan yang bertumpuk atau melewati batas adegan. Pastikan ada potongan kamera di awal dan akhir adegan terpilih agar perubahan tidak menggeser gerak kamera di lokasi lain. Setelah mengubah waktu dialog, susun ulang jika perlu. Gaya dan waktu bidikan yang disunting di panel kamera tidak ditulis balik ke naskah.

### Menyiapkan draf lewat agen

Jalankan dari akar repositori. Gunakan nama keluaran baru.

```bash
python studio/backend/storyboard.py examples/studio/Kopi-Tanpa-Diminum.txt --style smart --out local/sinematik.json
python studio/backend/render.py local/sinematik.json --width 1280 --out local/sinematik.mp4
```

Sesudah memuat proyek contoh di browser dan menunggu `window.isReady`, coba kode berikut untuk meninjau draf tanpa mengubah proyek. Parameter `scene` adalah nomor frame pertama adegan, bukan nomor urutnya. Hilangkan parameter itu untuk mengarahkan semua pasangan.

```js
const awal = studio.project()
const {shots, changed} = studio.planScenes({scene: 43, style: 'smart', lead: 3, minimum: 12, side: 1})
console.table(shots.map(({f, name}) => ({f, name})))
console.log(changed)
```

`changed` berisi frame awal setiap adegan yang diarahkan. Jalankan `await studio.load({...awal, shots})` untuk menerapkan dan `studio.qc()` untuk memeriksa. Bidikan dengan `director.smart` menggunakan komposisi dan reaksi baru. Simpan proyek dalam JSON dan gunakan Studio 4.1 atau lebih baru untuk memutar hasilnya.

## Storyboard & Episode Builder v4.0

Susun satu episode dari beberapa lokasi di satu linimasa. Agen AI dapat menulis naskah dalam format di bawah. Editor mengolah teks secara deterministik di perangkatmu, tanpa mengirim naskah ke layanan luar. Editor tidak memanggil model bahasa atau menyintesis rekaman.

![Naskah Kopi Tanpa Diminum dan kartu adegan dari hasil render Three.js](../docs/studio-v400.jpg)

### Coba dalam satu menit

1. Di tab **Adegan**, pilih **Storyboard**. Pada proyek awal, contoh [Kopi Tanpa Diminum](../examples/studio/Kopi-Tanpa-Diminum.txt) menggunakan empat klip suara bawaan. Pilih kartu kedua lalu klik bidikan **Wajah Jalu**. Geser ke F155 atau tekan putar untuk mendengar reaksinya.
2. Tempel naskah lain atau pilih **Buka TXT**. Atur format, gaya kamera dan tempo baca, lalu klik **Susun draf**. Koreksi baris yang ditandai. Tempo hanya berlaku untuk perkiraan waktu dialog tanpa audio.
3. **Unduh JSON** menyimpan salinan draf. **Batal** mempertahankan proyek semula. **Buka di editor** mengganti proyek aktif dengan draf lengkap dalam satu langkah yang bisa diurungkan. Simpan JSON proyek lama jika ingin menyimpannya secara permanen.
4. Pilih adegan di panel kiri. Atur lokasi dan suasana per adegan lewat **Efek**. Ikon mata pada proyek storyboard mengatur visibilitas di adegan yang dipilih. Objek baru hanya tampil di adegan aktif sampai ditampilkan di adegan lain. Properti yang digunakan lagi pada lokasi yang sama dapat berbagi pose. Tambahkan pose kunci untuk memisahkan geraknya.
5. Ubah kamera, pemeran, gerak dan waktu dialog di editor. Tambahkan rekaman yang kurang, lalu jalankan **Periksa** sebelum ekspor. [Video contoh](../docs/episode-v400.mp4) dan [proyek JSON](../examples/studio/Kopi-Tanpa-Diminum.json) memakai 244 frame, 24 fps, tiga lokasi dan delapan bidikan.

**Saat membuka ulang**, panel menampilkan versi hasil suntingan dan naskah sumber. Menekan **Susun draf** lagi membuat susunan baru dari teks. Perubahan manual pada kamera, tata ruang, VFX, mixer dan waktu tidak otomatis ditulis balik ke naskah.

### Bentuk naskah

```text
Judul: Kunci Kamar
# Berangkat | Kamar Kos | Cerah
Raka menguap.
Emak (penasaran): Kuncinya dibawa?

# Sudah di luar | Gang Melati | Sore
Raka: Sudah, Mak.
Emak berkata, “Itu kunci motor.”
* Raka | kaget | 1,2
```

- Tulis satu dialog atau aksi per baris. Awali komentar dengan `//`. Gunakan judul adegan seperti di atas, `Adegan 1 - Halte pagi`, atau `INT. KAMAR KOS - MALAM`. Tanpa judul adegan, baris kosong memisahkan adegan. Jika lokasi tidak ditulis, kata seperti *kamar*, *jalan* dan *taman* memberi petunjuk. Lokasi cadangan adalah Kedai Sore.
- Pilihan lokasi meliputi **Kamar Kos, Gang Melati, Jalan Raya, Taman Kota, Kedai Sore, Lapangan** dan **Kosong**. Pilih **Cerah, Sore** atau **Malam**. Latar, tokoh dan dekorasi berubah pada frame pertama adegan. Jalur Cahaya & VFX yang diaktifkan kemudian dapat menggantikan suasana bawaan.
- Tokoh yang muncul dalam aksi atau dialog hadir selama adegan itu. Nama dicocokkan dengan pemeran proyek aktif, lalu pustaka lokal. Nama baru mendapat profil pengganti. Tinjau desainnya. Untuk dialog baru, periksa perkiraan waktu dan rekamannya di **Audio**. Rekaman baru tidak dibuat. Klip lama digunakan jika nama dan teks cocok serta ID suara yang sudah ditentukan sesuai.
- Tulis `Nama: dialog` agar tanda baca dan kata kunci membantu memilih ekspresi. Tulis `Nama (emosi): dialog` untuk memilih sendiri. Pilih `netral`, `ramah`, `penasaran`, `kaget`, `kesal`, `sedih` atau `jahil`. Kalimat langsung seperti `“Pagi,” kata Nara.` dan gerak sederhana seperti `Jalu mengangguk.` juga didukung. Ubah paragraf bebas menjadi baris dialog atau gerak sebelum mengimpor.
- Gunakan `* Nama | gerakan | detik` untuk mengatur aksi 0,25–30 detik. Misalnya `diam`, `sapa`, `menguap`, `pikir`, `geleng`, `angguk`, `kaget` dan `tertawa`. Aksi jalan atau lari perlu pose posisi tujuan di editor agar berpindah tempat.
- Dua pembicara mendapat kamera percakapan, ekspresi atau lewat bahu. Kelompok lebih besar memakai bidikan bersama dan kamera yang mengikuti pembicara. Tinjau kelompok ramai, terutama di ruang sempit. Batas satu proyek adalah 48 adegan, 8 pemeran, 256 dialog, 220 karakter per dialog dan 300 detik. Bagi episode panjang menjadi beberapa proyek.

### Jalur agen dan terminal

Contoh arahan untuk agen AI

> Ubah ceritaku menjadi naskah Rex Studio 4.0 berbahasa Indonesia. Pertahankan nama tokoh dan dialog yang sudah direkam. Tunjukkan akibat setiap keputusan lewat aksi atau respons pendengar. Gunakan format examples/studio/Kopi-Tanpa-Diminum.txt. Simpan sebagai TXT, susun JSON, periksa benturan dan batas aman, lalu laporkan dialog yang masih perlu direkam.

Jalankan dari akar repositori dengan Python, Playwright dan Chromium. Untuk ekspor video siapkan juga FFmpeg dan FFprobe. Gunakan nama keluaran baru.

```bash
python studio/backend/storyboard.py examples/studio/Kopi-Tanpa-Diminum.txt --out local/kopi.json
python studio/backend/render.py local/kopi.json --width 1280 --out local/kopi.mp4
```

Perintah pertama menerima `--base proyek.json` untuk memakai profil dan klip proyek lain, `--tempo 1.1`, `--style faces` atau `--style shoulder`, dan `--aspect 9:16`. Kedua perintah menerima `--browser` untuk lokasi Chromium lokal. Jika ada peringatan pemeriksaan, buka JSON dan perbaiki bagian terkait sebelum merender.

Di browser, `studio.fromScript(teks, {style:'dialog', tempo:1, aspect:'16:9'})` mengembalikan draf baru tanpa mengubah proyek aktif. Gunakan `await studio.load(draf)` jika hendak memuatnya. Fungsi `studio.scene(frame)` membaca adegan pada frame tersebut. Properti opsional `board.scenes` pada JSON `rex-1` memuat `f`, `name`, `set`, `look` dan daftar ID `hidden`. Awal adegan termasuk dalam rentang, frame pertama adegan selanjutnya berada di luar rentang. Bidikan, dialog dan pose tetap memakai nomor frame global. Untuk proyek dengan beberapa lokasi gunakan Studio 4.0 atau lebih baru agar pergantian lokasi ikut dirender.

## Akting tokoh v3.9

**Advanced Character Acting Studio** mengatur perhatian tokoh selama percakapan. Buka **Akting** di linimasa atau **Akting tokoh** di inspektor. Tombol putar di panel menggunakan suara proyek. Kamu bisa mengubah akting sambil mempertahankan rekaman dan bentuk bibir tiap suku kata.

![Panel Akting menampilkan frame 121 ketika Jalu mendengar harga kopi](../docs/studio-v390.jpg)

### Coba Harga Bikin Melek

Buka [proyek JSON](../examples/studio/Harga-Bikin-Melek.json) melalui ikon folder. Unduh berkas mentah terlebih dahulu. [Video hasil render](../docs/akting-v390.mp4) memakai empat rekaman bawaan Jalu dan Nara. Satu detik berisi 24 frame.

1. Pilih Jalu. Klik **Kedip** di jalur isyarat. Jalu mengantuk dan menatap kopi. Saat meminta kopi pada F24 ia sudah mengangkat pandangan ke Nara.
2. Klik dialog **Tujuh puluh ribu.** di F84. Pilih Nara untuk melihat tangan yang menjelaskan harga. Kembali ke Jalu dan geser ke F109–F121. Mata Jalu membesar sebelum suara **Hah?!** masuk pada F116. Coba ganti **Terperanjat** dengan **Geleng** dan putar ulang bagian yang sama.
3. Di inspektor kamera, pilih **Bingkai → Wajah & bahu** untuk adegan reaksi. Kamera menghitung ruang dari kepala, rambut dan bahu sehingga tangan yang terangkat tidak mengubah pembesaran gambar. Pada bidikan ini lengan dan kaki dapat keluar dari bingkai.
4. Klik **Terapkan akting** untuk menyimpan draf semua tokoh sebagai satu langkah. **Batal** menutup draf. Setelah menerapkan, gunakan **Periksa** untuk mencari benturan dan masalah batas aman. Simpan salinan JSON jika ingin memakai kembali pengaturan tokohnya.

### Mengarahkan dialog sendiri

- **Arahkan berdua** memasangkan tokoh pilihan dengan lawan bicara. Jika ada lebih dari dua tokoh, aktifkan untuk satu tokoh, pilih lawan bicara yang diinginkan, lalu klik **Arahkan berdua**. Pendengar memberi respons singkat setelah jeda yang dipilih. Tokoh yang disembunyikan tidak menjadi sasaran aktif.
- **Isyarat di frame ini** muncul saat kursor berada di luar isyarat tokoh tersebut. Isyarat baru berakhir paling lambat setelah 24 frame, di akhir dialog aktif atau sebelum isyarat berikutnya. Klik isyarat untuk melompat ke tengah dan mengubah waktu, sasaran, ekspresi atau gestur. Geser waktu isyarat manual jika memindahkan dialog. Reaksi otomatis mengikuti waktu dialog.
- **Tangan** menentukan sisi yang diutamakan. Gestur lengan percakapan bekerja saat diam atau duduk. Jika telapak memegang benda, gestur memakai tangan bebas. Gerak jalan, aksi khusus dan simulasi jatuh tetap diutamakan. Tinjau jangkauan tangan terhadap perabot, terutama saat memperbesar intensitas.
- **Lepas akting tokoh** menghapus pengaturan tokoh itu dalam draf. Tokoh lain mempertahankan pengaturannya. Tanpa properti `acting`, Studio memakai perilaku proyek lama, termasuk pengaturan Smart Animation.

### Data untuk agen

Tambahkan nilai berikut sebagai properti `acting` pada objek tokoh Jalu untuk mencoba satu reaksi. Contoh ini memerlukan tokoh `nara` dan durasi sedikitnya 135 frame.

```json
{
  "partner": "nara", "intensity": 1.06, "hand": "R", "delay": 5,
  "beats": [
    {"start": 109, "end": 135, "target": "nara", "mood": "kaget", "gesture": "kaget"}
  ]
}
```

| Properti | Nilai dan pengaruh |
| --- | --- |
| `partner`, `target` | ID lawan bicara dan sasaran tiap isyarat. Gunakan `null` untuk arah tubuh. Sasaran juga boleh berupa properti berpose kunci tanpa pegangan atau simulasi. |
| `intensity`, `hand`, `delay` | Intensitas 0,1–1,5. Sisi `L` atau `R`. Jeda respons pendengar 0–12 frame. |
| `beats` | Hingga 128 isyarat berurutan per tokoh, tanpa tumpang tindih. `start` termasuk, `end` tidak termasuk. Panel menampilkan frame terakhir yang terlihat. |
| `mood` | `netral`, `ramah`, `penasaran`, `kaget`, `kesal`, `jahil`, `sedih`. |
| `gesture` | `diam`, `angguk`, `geleng`, `jelas`, `tanya`, `kaget`, `kedip`, `tawa`. |

Gunakan `studio.acting('jalu', 121)` untuk membaca pose tambahan, tatapan, respons dan keadaan wajah pada satu frame. Hasilnya `null` jika akting tidak aktif, tokoh tersembunyi atau simulasi jatuh sedang berlangsung. Untuk sudut reaksi, gunakan `"framing": "portrait"` pada shot. Arah tatapan mengikuti posisi pose dan sudut leher dibatasi. Putar tubuh dengan pose kunci jika sasaran berada di belakang tokoh.

## Cahaya & VFX v3.8

Buka **VFX** dari linimasa atau **Cahaya & VFX** dari pengaturan adegan. Gunakan penggeser untuk meninjau draf dengan kualitas ekspor. **Terapkan** menyimpan seluruh perubahan sebagai satu langkah yang bisa diurungkan. **Batal** menutup draf. Untuk kembali ke pencahayaan awal, gunakan **Pulihkan cahaya biasa dan hapus efek**. Tombol ini langsung menyimpan perubahan dan bisa diurungkan.

![Dua tokoh menyaksikan portal terbuka di tengah hujan](../docs/studio-v380.jpg)

### Coba Gerbang Hujan

Unduh [Gerbang-Hujan.json](../examples/studio/Gerbang-Hujan.json) dalam bentuk mentah dan buka dengan ikon folder. [Video contoh](../docs/gerbang-v380.mp4) memuat 84 frame pada 24 fps. Adegan mengandung kilatan petir dan ledakan.

1. Geser dari F0 ke F30. Warna lampu utama, lampu tepi, cahaya sekitar dan latar berubah dari senja ke malam. Pilih **Hangat** lalu tekan **Pasang di F30** untuk mengubah titik tersebut. Klik penanda untuk kembali ke suatu titik. Titik awal selalu ada. Tambahkan dua titik dengan suasana sama untuk menahannya selama beberapa detik.
2. Pilih jalur **Portal** untuk melihat bagian tengah klip. Atur posisi X ke samping, Y ke kedalaman dan Z ke atas dalam meter. Coba ubah **Pendar** ke 0, lalu kembalikan ke 1,2. **Lembut bayangan** mengatur radius penyaringan bayangan. **Pola acak** mengubah susunan partikel atau cabang petir secara konsisten.
3. Periksa F53 saat ledakan menerangi Jalu. Turunkan **Guncangan** ke 0 untuk mematikan goyangan kamera. Tombol **Periksa** di editor memperhitungkan guncangan dalam batas aman tokoh. Periksa juga apakah efek menutupi wajah atau mengganggu keterbacaan teks.
4. Untuk membuat ledakan dari simulasi, buka [Kopi Terbang](../examples/studio/Kopi-Terbang.json), geser ke F0 lalu tekan **Dari benturan**. Ledakan dimulai saat cangkir menyentuh lantai di F31. Klip menyimpan salinan waktu benturan dan posisi dasar benda. Sesuaikan lagi jika simulasi berubah. Atur efek suara secara terpisah di panel Audio.

### Data agen dan batas render

Proyek lama tetap memakai pencahayaan biasa selama properti opsional `cinema` belum ditambahkan. Format proyek tetap `rex-1`. Berikut contoh nilai `cinema` untuk proyek dengan minimal 60 frame.

```json
{
  "lights": [{"at": 0, "mood": "sore"}, {"at": 30, "mood": "malam"}],
  "bloom": 1.2, "softness": 3.6, "shake": 0.62,
  "cues": [
    {"kind": "portal", "start": 17, "end": 59, "point": [0, 0.32, 1.12], "scale": 0.91, "seed": 19}
  ]
}
```

- **Cahaya** memakai 1–64 titik `at` yang meningkat dari frame 0. Pilih `sore`, `akrab`, `tegang` atau `malam`. Nilai `bloom` berada di rentang 0–2, `softness` 0–6 dan `shake` 0–1.
- **Klip** mendukung hingga 24 entri `portal`, `rain`, `bolt`, `embers` atau `burst`. Frame pertama ikut dirender. Nilai `end` di JSON adalah frame pertama setelah klip sehingga F17–F58 di panel disimpan sebagai 17 dan 59. Gunakan koordinat −40 hingga 40, skala 0,1–6 dan bilangan bulat 0–99999 untuk `seed`.
- **Render** memakai modul [mood-lighting](../skills/mood-lighting/) dan [advanced-vfx](../skills/advanced-vfx/), bayangan PCF dan pendar dua radius sebelum vinyet serta subtitle. Satu lampu tambahan mengikuti efek terkuat di tiap frame. Kualitas rendah pada kanvas utama menghemat kerja GPU dengan menonaktifkan bayangan. Panel VFX dan ekspor menggunakan kualitas tinggi. Hasil warna bisa sedikit berbeda antarperangkat.
- **Audio** di contoh berupa efek suara sintetis yang tertanam di JSON. Klip visual baru tidak otomatis menghasilkan suara.

## Physics & Collision Studio v3.7

Pilih **Fisika** di linimasa. Di inspektor objek, tombol **Fisika dan benturan** membuka panel yang sama. Semua pengaturan berlaku pada draf. **Terapkan fisika** menyimpan perubahan sebagai satu langkah yang bisa diurungkan. **Batal** mempertahankan adegan awal. Proyek lama tetap memakai pose dan pegangan yang sudah ada.

![Cangkir memantul di depan kedai saat Jalu terpental dan Nara terkejut](../docs/studio-v370.jpg)

### Coba Kopi Terbang

Buka [proyek contoh](../examples/studio/Kopi-Terbang.json) lewat ikon folder. Unduh berkas JSON mentah dari GitHub terlebih dahulu. Proyek ini menggunakan properti kedai, dua tokoh dan efek suara pendek. Satu detik terdiri atas 24 frame.

1. Pilih **Cangkir** di panel Fisika. Dari frame 0 sampai 14, cangkir mengikuti tangan kanan Jalu. Setelah frame 14, cangkir bergerak dari posisi telapak dengan kecepatan X 1,48 m/s dan kecepatan naik 2,18 m/s.
2. Klik **F31** untuk memeriksa pantulan pertama. Gunakan panah di samping penggeser untuk melihat satu frame sebelum dan sesudah benturan. Pantulan 55% mempertahankan 55% kecepatan tegak lurus permukaan sesudah kontak. Atur 0% untuk menghentikan pantulan.
3. Pilih **Jalu** dan geser waktu dari frame 39 hingga 65. Ragdoll membuat lengan dan kaki ikut bergerak saat Jalu terpental. Kecepatan maju negatif melempar tokoh ke belakang. Putaran diukur dalam radian per detik.
4. Coba ubah gravitasi, lalu klik **Batal** untuk kembali ke contoh. Efek suara dalam contoh mengikuti waktu benturan awal. Jika lintasan berubah, pindahkan awal efek di **Audio** mengikuti frame kontak baru.

### Membuat simulasi

- **Benda** — pilih properti, aktifkan **Gravitasi**, tentukan frame awal, kecepatan X, Y dan naik dalam meter per detik, serta pantulan. Z positif mengarah ke atas. Cangkir, kerupuk, termos dan sandal juga mendukung pegangan kiri atau kanan. **Ambil** memasang benda ke tangan pada frame itu. **Lepas** adalah frame terakhir benda masih menempel. Tanpa gravitasi, pegangan berlanjut sampai akhir. Satu tangan tidak bisa memegang dua benda pada frame yang sama.
- **Tokoh** — aktifkan **Ragdoll** pada frame benturan. Gunakan ruang yang cukup dan lantai datar. Setelah frame awal, simulasi mengambil alih posisi serta gerak tubuh hingga akhir klip. Menonaktifkan fisika membuka kembali animasi asli.
- **Rapikan benda statis** mencoba memindahkan properti yang bertumpuk pada frame pratinjau. Benda besar didahulukan. Tokoh, objek terkunci, benda yang dipegang, objek bersimulasi dan properti dengan beberapa pose tidak dipindahkan. Tinjau hubungan dengan perabot penopang setelah koreksi.
- **Hindari perabot** memerlukan tokoh tanpa ragdoll dengan minimal dua pose. Studio menyisipkan titik belok di antara pose awal dan akhir di lantai. Batas waktu tetap. Sediakan cukup waktu untuk berbelok dan sesuaikan arah hadap bila perlu.
- Klik **Periksa** setelah menerapkan. Studio memeriksa tumpang tindih per bagian mesh dan memperingatkan lintasan cepat yang melewati penghalang statis di antara dua sampel. Periksa kontak visual, gerak tangan, jalur tokoh lain dan batas kamera sebelum ekspor.

### Batas simulasi dan data agen

Gerak benda memakai kotak sejajar sumbu, empat langkah per frame dan penghalang statis. Orientasi benda tetap sejak lepas. Benda bergerak tidak saling memberi impuls. Ragdoll bekerja pada bidang vertikal searah hadap dengan kontak lantai. Perabot dan tokoh lain tidak menahan ragdoll. Rute memakai denah perabot statis, tanpa prediksi lintasan tokoh lain atau dinding dekorasi. Benturan yang terdeteksi bisa berupa peringatan dari kotak pembatas. Tinjau pratinjau untuk memastikan kontak sebenarnya.

Bidang tambahan pada objek `rex-1` bersifat opsional. Gunakan Studio 3.7 atau lebih baru untuk merender simulasi. Contoh untuk cangkir di tangan kanan Jalu

```json
{
  "hold": {"actor": "jalu", "side": "R", "start": 0},
  "physics": {"start": 14, "gravity": 9.81, "velocity": [1.48, 0, 2.18], "bounce": 0.55}
}
```

Tokoh memakai `physics.velocity` berisi dua angka untuk gerak maju dan naik serta `spin` sebagai pengganti `bounce`. Gunakan nomor frame mulai 0. Gravitasi 0,5–30 m/s², kecepatan −30 hingga 30 m/s per komponen, pantulan 0–0,95, putaran −18 hingga 18 rad/s.

Setelah `window.isReady`, gunakan `studio.physics(frame)` untuk membaca `bodies`, `contacts`, `events` dan `failures`. Kontak menunjukkan tumpang tindih saat itu. Peristiwa memuat waktu benturan di seluruh simulasi. `studio.corrected(frame)` memberi salinan proyek beserta daftar `changes`. `studio.rerouted('jalu')` memberi salinan beserta jumlah `turns`. Setelah meninjau hasil, muat dengan `await studio.load(hasil.project)` dan jalankan `studio.qc()`.

## Audio & Voice Studio v3.6

Klik **Audio** di linimasa atau buka **Efek → Audio & Voice Studio**. Coba dengan empat rekaman bawaan **Kopi Bikin Melek**. Semua pemrosesan dilakukan di browser. Tidak perlu akun, kunci API atau kredit suara.

![Mixer Jalu dan Nara dengan jalur suara terpisah dan empat baris ekspresi](../docs/studio-v360.jpg)

### Menyeimbangkan suara

1. Klik gelombang untuk memindahkan posisi putar. Angka waktu memakai menit, detik dan perseratus detik. Klik waktu di baris dialog untuk mendengar campuran selama dialog itu.
2. Atur **Volume** per tokoh. Sebagai contoh, turunkan Jalu ke 92% untuk menyesuaikan kedua dialognya. Untuk mengubah satu kalimat saja, gunakan volume klip di inspektor dialog. Pengaturan per tokoh mengalikan volume klip. Gelombang menampilkan rekaman asli, sedangkan angka dBFS menunjukkan puncak campuran sebelum pembatasan.
3. **M** membisukan jalur. **S** hanya memperdengarkan jalur yang dipilih. Beberapa jalur bisa memakai Solo bersamaan. Bisu selalu diutamakan. Periksa kedua tombol sebelum ekspor karena WAV dan MP4 mengikuti pengaturan ini.
4. Klik **Tambah latar** untuk satu rekaman latar atau **Efek suara** untuk menambah hingga 16 klip. Impor mulai dari posisi putar dan kolom **Mulai** menggunakan nomor frame. **Redam latar** menurunkan volume latar saat ada suara dialog. Nilai 60% menyisakan sekitar 40% dari volume latar. Efek suara tetap pada volumenya.
5. Klik **Unduh WAV** untuk mengambil campuran draf selama durasi proyek, dalam PCM16 mono 48 kHz. **Terapkan audio** menyimpan perubahan pada proyek untuk dipakai saat ekspor video. **Undo** mengembalikan seluruh pengaturan sebelumnya. **Batal** membuang draf. Simpan proyek JSON dengan Ctrl+S.

### Dialog, ekspresi dan gerak bibir

- Pilih ekspresi di baris dialog atau terima saran dari kata dan tanda baca. Contohnya, “Hah?!” mendapat saran **kaget**. Periksa konteks sendiri untuk ironi dan sarkasme. Ekspresi mengatur wajah. Rekaman suara tetap sama.
- **Sinkronkan semua dialog** mengaktifkan **Bibir ID** pada setiap klip bersuara. Bisa juga diaktifkan per dialog. Mode ini aktif saat mengimpor rekaman dialog baru. Proyek lama mempertahankan gerak bibir sebelumnya sampai diaktifkan.
- Pilih klip di linimasa dan isi **Teks ucap** bila pelafalan berbeda dari subtitle. Misalnya, gunakan “tujuh puluh ribu” untuk subtitle “Rp70.000”. Bila kosong, Studio memakai teks subtitle. Mengubah teks tidak merekam ulang dialog.
- Studio memperkirakan gerak bibir dari energi rekaman sebelum pencampuran dan bobot huruf. Untuk memperbaiki satu frame, geser waktu ke frame dalam klip dan pilih **Bibir F…**. Gunakan **MBP** untuk bibir rapat, **FV** untuk gigi dan bibir, **IE** untuk melebar atau **OU** untuk membulat. Pilih **Otomatis** untuk membatalkan koreksi di frame itu. Saat hening, bibir tetap diam. Musik, efek, bisu dan solo tidak mengubah animasi mulut.
- Simpan identitas pemeran di **Character Creator → Identitas & Suara**. Unduh arahan rekaman lewat **Efek → Unduh arahan suara**. Studio hanya mengolah berkas lokal dan memeriksa metadata Voice ID. Gunakan layanan suara pilihan secara terpisah bila memerlukan rekaman baru.

### Data audio untuk agen

Semua bidang tambahan bersifat opsional pada proyek `rex-1`. Gunakan versi 3.6 atau lebih baru untuk membaca dan merender pengaturan audio ini.

- `mixer` memuat `duck` antara 0 dan 1 serta `voices`, daftar pengaturan volume berdasarkan `role`. Satu per tokoh. Volume berada antara 0 dan 2. `mute` dan `solo` berupa boolean opsional.
- `effects` berupa daftar klip dengan bidang yang sama seperti `music` yaitu `name`, `audio` Base64, `start` dalam frame dan `volume`. Keduanya mendukung `mute` dan `solo`.
- Di setiap dialog, `spoken` memuat teks ucap dan `lipSync` mengaktifkan perkiraan gerak bibir Indonesia. Pertahankan `marks` yang masih cocok dengan rekaman. Setelah `window.isReady`, panggil `studio.lips(idDialog)` untuk memeriksa pasangan bentuk dan bukaan per frame. `studio.wav()` mengembalikan Blob WAV proyek yang sudah diterapkan.

## Sutradara Kamera v3.5

Coba dengan adegan bawaan **Kopi Bikin Melek**. Buka **Kamera → Sutradara dialog**. Pada frame 50, lihat Jalu dari balik bahu Nara. Lompat ke frame 120 untuk melihat reaksi Jalu ketika mendengar harga kopi.

![Draf enam bidikan dengan pratinjau dialog Jalu dan Nara](../docs/studio-v350.jpg)

1. Pilih **Percakapan** untuk memadukan bidikan lewat bahu dengan reaksi wajah, **Ekspresi** untuk mengutamakan wajah atau **Lewat bahu** untuk menempatkan kamera dekat lawan bicara. Bila tokoh membelakangi kamera, coba sisi **Sebaliknya**. Pilihan ini berlaku di seluruh draf.
2. Atur **Durasi minimum** dan **Antisipasi** dalam frame. Pada 24 fps, 12 frame berarti setengah detik. Antisipasi 3 memindahkan potongan tiga frame sebelum awal ucapan. Mode Percakapan memberi waktu dua kali lipat untuk ekspresi kaget, kesal, sedih atau jahil. Klip yang terlalu dekat dapat berbagi bidikan.
3. Pilih satu bidikan atau geser pengatur waktu. Ubah **Sudut** dan **Maju (%)** untuk bidikan itu. Nilai negatif menjauhkan kamera. Mengganti gaya, sisi atau waktu global menyusun ulang seluruh draf.
4. **Batal** mempertahankan proyek. **Terapkan kamera** mengganti seluruh jalur kamera dalam satu langkah. **Undo** mengembalikan jalur lama. Waktu dialog, suara, pose dan properti tetap. Jika waktu dialog berubah, susun ulang draf bila perlu.
5. Klik **Periksa** setelah menerapkan dan tinjau hasilnya. Wajah yang terhalang atau tokoh yang berhimpit dapat memerlukan pemindahan properti atau penyesuaian posisi. Dalam format tegak, kamera berdua memakai sudut lebih tinggi. Kamera lewat bahu mengutamakan wajah pembicara sehingga bahu di depan bisa berada di luar bingkai.

Penyusunan otomatis memerlukan **dua tokoh yang berbicara**, keduanya terlihat, dengan klip dialog yang tidak bertumpuk. Tokoh tambahan boleh hadir tanpa dialog. Untuk adegan lain, pilih kamera bebas. Gunakan **Ikuti tokoh** untuk mengunci sasaran ke posisi tokoh, **Orbit (°)** untuk mengitari sasaran dan **Gerak halus** untuk memperlambat awal dan akhir pergerakan. Beralih dari bidikan sutradara ke kamera bebas memakai posisi dasar bidikan.

### Integrasi agen

Setelah `window.isReady`, coba kode berikut di konsol Studio. Simpan salinan proyek terlebih dahulu bila ingin mempertahankan jalur kamera lama.

```js
const proyek = studio.project()
const shots = studio.planDialogue({style: 'dialog', minimum: 12, lead: 3, side: 1})
console.table(shots.map(({f, name}) => ({f, name})))
```

Panggilan di atas mengembalikan draf saja. Setelah memeriksanya, jalankan langkah berikut untuk memuat versi baru.

```js
await studio.load({...proyek, shots})
console.log(studio.qc())
```

- Pilihan `style` adalah `dialog`, `faces` dan `shoulder`. Nilai `side` adalah `1` atau `-1`. Rentang `minimum` 1–96 dan `lead` 0–24 frame.
- Setiap bidikan otomatis menyimpan `director` dengan `roles` berisi dua ID tokoh dalam urutan tetap, `side`, `kind` dan `dolly` antara −0,3 dan 0,3. Contoh `over-a` melihat tokoh B dari bahu A. Editor menghitung sudut dari posisi tokoh saat frame digambar.
- Bidikan bebas mendukung `follow` berupa ID tokoh, `arc` antara −180 dan 180 derajat dan `smooth` berupa boolean. Jangan gabungkan `follow` dan `director`. Proyek lama dapat dibuka tanpa menyusun ulang kamera. Gunakan Studio 3.5 atau lebih baru untuk merender bidang tambahan ini.

## World Builder v3.4

Buka **Aset → Templat Tata Dunia**. Pilih **Warung & Sandal**, **Gang Sore**, **Taman Santai** atau **Kamar Kos**. Keempat gambar di bawah berasal dari editor.

![Warung dan sandal, Nara di Gang Sore, taman kota dan kamar kos](../docs/templat-v340.jpg)

- **Gabungkan** mempertahankan properti lama. **Ganti properti** menghapus properti yang tidak dikunci beserta animasinya. Kedua pilihan menjaga tokoh, dialog dan properti terkunci. **Batal** mempertahankan adegan. **Undo** mengembalikan perubahan dalam satu langkah.
- Untuk mengubah latar saja, gunakan **Efek → Lokasi**. Pilih Kedai Sore, Gang Melati, Jalan Raya, Taman Kota, Kamar Kos, Lapangan atau Kosong.
- Ada 10 properti baru, yaitu sandal, gerobak, kursi plastik, pagar, tiang listrik, tempat sampah, kasur, TV, jendela dan pintu. Kontrol **Warna cat** tersedia pada semuanya serta pada warung, kos, angkot dan skuter.
- **Ratakan grid** mencari posisi kosong pada kelipatan 0,5 meter. **Taruh di lantai** mengikuti permukaan set. Ketika digeser, benda yang berpijak di trotoar akan turun ke jalan, sedangkan pose yang sengaja diangkat mempertahankan ketinggiannya. Pijakan otomatis mengikuti lantai bawaan. Untuk naik ke atas properti lain, atur ketinggian pose.
- Setelah mengganti latar, periksa seluruh linimasa. Penempatan otomatis menghindari tabrakan pada frame yang sedang diedit. Jalur gerak pada frame lain tetap perlu diperiksa.

## Perbaikan v3.3.1

1. Buka contoh Kopi Bikin Melek, pilih **9:16**, lalu aktifkan panduan area aman. Di **Kamera → Bingkai**, **Otomatis** menjaga semua tokoh pada bidikan lebar (jarak minimal 3 m). Bidikan dekat mengikuti kepala dan bahu pemeran terdekat dengan sasaran X. **Seluruh tubuh** menjaga semua pemeran pada jarak berapa pun. **Manual** mempertahankan sudut pilihanmu dan tetap mengaktifkan pemeriksaan. Data lama tanpa `framing` memakai otomatis. Untuk memakai komposisi lama, atur `framing` ke `manual` per bidikan.
2. Klik **Periksa**. Studio mengevaluasi pose dan batas model setiap frame, menguji garis pandang ke wajah, dan mencoba sudut lain jika kamera otomatis terhalang. Klik nomor frame untuk meninjau masalah. Ekspor browser menampilkan ringkasan temuan sebelum dimulai.
3. Saat kamu menambah atau menggeser objek, Studio mencari ruang kosong di sekitar titik tujuan. Gunakan **Cari ruang kosong** pada pose yang bermasalah. Kunci objek untuk melindungi pengaturan dan keyframe. Pada cangkir, kerupuk, atau termos, pilih **Pegangan** untuk mengikuti tangan sepanjang adegan. Lepas untuk kembali ke keyframe asli. Kaki bergerak bersama badan saat melompat.
4. Untuk suara berulang, simpan **ElevenLabs Voice ID** di Character Creator → Identitas & Suara, lalu gunakan karakter tersimpan di episode berikutnya. **Efek → Unduh arahan suara** menghasilkan `pemeran.json` untuk agen. Saat impor, masukkan ID yang dipakai membuat audio. Klip lama tanpa ID bisa dilengkapi dari panel dialog. Studio membandingkan metadata, tidak mengenali identitas dari suara dan tidak memanggil ElevenLabs. Jangan masukkan kunci API.
5. Pemutaran berulang memulai ulang gambar bersama audio. Interpolasi elastis dibatasi antara 0,1 dan 8 untuk skala. Undo dan redo ikut disimpan otomatis. Jika penyimpanan lokal gagal, unduh JSON sebelum menutup tab.

**Batas pemeriksaan.** Studio menggunakan kotak pembatas per bagian model dan sinar ke wajah. Benda miring dapat memicu peringatan palsu, dan penghalang yang hanya menutupi sebagian wajah bisa terlewat. Gerak di antara dua frame, bayangan dan kontak jari tetap perlu ditinjau secara visual. Jalur animasi impor tidak ditulis ulang ketika dibuka. Pemeriksaan seluruh frame dapat memakan waktu pada adegan panjang.

## Pembaruan v3.3 — Animation Library & Smart Animation

- **Perpustakaan gerakan (16 aksi)** di tab kiri **Animasi** dengan filter kategori (`Dasar`, `Aksi`, `Interaksi`, `Ekspresi & Komedi`) dan pencarian: `diam`, `duduk`, `pikir`, `menguap`, `jalan`, `lari`, `lompat`, `tersandung`, `sapa`, `angguk`, `geleng`, `tunjuk`, `tepuk`, `kaget`, `tertawa`, `sorak`.
- **Transisi gerakan halus (*pose blending*)**: perpindahan antar-keyframe otomatis di-blend halus selama durasi `Transisi (frame)` (default `8` frame, dapat diatur 0–48 per keyframe).
- **Smart Animation** (toggle di tab **Efek**, aktif bawaan): bernapas & berkedip alami berdasarkan seed karakter, otomatis menatap lawan bicara saat mendengarkan dialog, anggukan mikro pendengar, serta penyesuaian pijakan kaki otomatis.

## Pembaruan v3.2 — Character Creator & Library

- **Character Creator 3D interaktif** dengan pratinjau *turntable* 360°, pilihan ekspresi, kustomisasi wajah (alis, bintik, kacamata), rambut (model, poni, ikatan, warna), pakaian (preset cepat + pakaian alternatif), profil suara, kepribadian, kebiasaan gerak, dan tombol **Acak**.
- **10 aksesori 3D prosedural** (`topi`, `kupluk`, `peci`, `headphone`, `pita`, `kacamata-hitam`, `kumis`, `syal`, `tas`, dan `kucing` lengkap dengan telinga, kumis tipis & ekor).
- **Perpustakaan Karakter permanen** berisi 7 preset siap pakai (**Jalu**, **Nara**, **Bagas**, **Raka**, **Dika**, **Emak**, **Kucing Oren**) + penyimpanan karakter kustom di IndexedDB lokal, riwayat revisi desain otomatis, dan ekspor/impor `.rexchar.json`.

## Pembaruan v3.1 — Professional Editor Update

- **Antarmuka gelap baru** dengan bilah alat transformasi vertikal (`Q/W/E/R`), panel kiri **Adegan / Aset** (drag-and-drop aset langsung ke panggung 3D), serta inspektor berbasis kartu.
- **Gizmo 3D interaktif** untuk menggeser (`W`), memutar (`E`), dan mengubah ukuran (`R`) objek langsung di ruang set, lengkap dengan grid lantai (`G`) dan snap.
- **Linimasa multi-track interaktif** dengan trek **Keyframe** khusus per objek (diamond dapat diseret), klip dialog yang bisa digeser & dipotong tepinya, batas potong kamera yang dapat diseret, indikator frame hover, dan zoom `Ctrl+Scroll`.
- **Editor keyframe & kurva easing** (`smooth`, `linear`, `easeIn`, `easeOut`, `easeInOut`, `hold`, `bounce`, `elastic`) dengan pratinjau kurva SVG, salin/tempel pose, serta navigasi antar-keyframe.
- **Dukungan rasio vertikal & horizontal**: `16:9`, `9:16` (dengan panduan area aman Reels/Shorts), `1:1`, dan `4:5` untuk pratinjau maupun ekspor MP4 / `studio/backend/render.py`.
- **Mode pratinjau `Kentang`** (`Rendah` / `Sedang` / `Tinggi`) agar ringan di perangkat berspesifikasi rendah; ekspor MP4 selalu memakai kualitas tinggi tanpa gizmo/grid.
- **Autosave & pemulihan proyek** otomatis di IndexedDB lokal (dengan fallback `localStorage`), riwayat undo/redo 50 langkah, dan laporan **Periksa (QC)** dengan tombol lompat ke frame terkait.
- **Kompatibel penuh dengan proyek v3.0/v3.1 (`rex-1`)** dan tetap 100% lokal serta luring.

## Coba dalam satu adegan

Dari akar repositori jalankan `python studio/install.py` dengan Python 3.10+. Buka `local/Rex-Studio.html` di Chrome atau Edge terbaru dengan WebGL2, import map dan Web Audio. Pilih `--out local/Editor-baru.html` untuk membuat salinan lain. Pengemasan hanya memakai pustaka standar Python.

![Gang Sore dan panel kamera di Rex Studio 3.4](../docs/studio-v340.jpg)

1. Tekan Spasi untuk memutar **Kopi Bikin Melek**, percakapan 7,5 detik antara Jalu dan Nara. Klik penggaris waktu untuk berpindah. Tombol panah bergerak satu frame.
2. Pilih Jalu di panggung. Geser waktu, ubah gerakan ke **Sapa**, lalu kembalikan ke **Diam** di frame berikutnya yang diinginkan. Perubahan posisi dan rotasi membuat pose baru. Warna, rambut dan ukuran berlaku untuk seluruh adegan.
3. Klik **+** untuk menambah tokoh atau properti. Objek baru ditempatkan di dekat pusat set jika ruangnya tersedia. Geser X ke kanan, Y menjauhi kamera depan, Z ke atas. Gunakan **Efek** untuk mengatur lokasi, cahaya, vinyet, durasi dan audio latar.
4. Pilih **Potong kamera** pada frame baru dan atur jarak serta sudut kamera. Ikon batas aman hanya tampil di layar kerja.
5. Klik klip dialog untuk mengatur ekspresi, teks, volume dan rentang frame. **Dialog** menambahkan klip pada posisi saat ini. Impor rekaman WAV atau berkas audio yang didukung browser. Gerak bibir mengikuti amplitudo dan penanda bentuk mulut jika ada. Mode Bibir Indonesia juga menggunakan teks ucap atau subtitle untuk memperkirakan bentuk bibir. Unggah rekaman pengganti untuk mengubah ucapan.
6. Klik **Periksa** dan putar ulang adegan. Periksa otomatis menandai potensi masalah, antara lain kepala pembicara dekat tepi, jarak antartokoh, dialog tumpang tindih dan audio terpotong. Tinjau juga benturan yang dilaporkan dan periksa hasil dengan panduan area aman.
7. **Ctrl+S** mengunduh JSON beserta audio. Simpan sebelum menutup halaman. Gunakan ikon folder untuk membukanya lagi. Editor menyimpan riwayat urung di memori selama halaman terbuka.

**Privasi.** Audio tertanam di JSON. Bagikan hanya dengan pihak yang boleh menerimanya. Editor tidak mengirim proyek, memanggil layanan suara, atau memerlukan kunci API. Pustaka skill berisi tautan panduan GitHub yang memerlukan internet. Editor tidak menjalankan semua skill secara otomatis.

## Ekspor

Pilih **Ekspor MP4** dan resolusi sesuai rasio proyek, misalnya 1920×1080 atau 1080×1920. WebCodecs harus mendukung H.264 serta AAC atau Opus. Simpan JSON terlebih dahulu. Saat browser kekurangan memori atau tidak mendukung enkode, gunakan jalur Python berikut dari akar repo.

```bash
python -m pip install playwright
python -m playwright install chromium
python studio/backend/render.py local/adegan.json --width 1280 --out output/adegan.mp4
```

Siapkan FFmpeg dengan libx264 dan ffprobe di PATH. Gunakan `--browser /lokasi/chromium` bila sudah memasang Chromium sendiri. Hilangkan argumen JSON untuk merender contoh. Ekspor Python memeriksa jumlah frame, resolusi, durasi audio dan video, lalu menyimpan MP4 H.264/AAC ke nama baru. Tidak ada kewajiban memasang Playwright untuk mengedit atau memakai ekspor browser.

## Bertukar proyek dengan agen

Contoh permintaan untuk agen

> Buka salinan kopi.json. Jaga identitas dan suara kedua tokoh. Tambahkan anggukan kecil Nara setelah frame 135 dan kembalikan ke diam di frame 163. Simpan sebagai kopi-revisi.json, buka ulang dan periksa hasilnya.

- Format `rex-1` menggunakan 24 fps tetap, 16:9, 9:16, 1:1 atau 4:5, 24–7200 frame. Frame pertama bernomor 0. Batas akhir dialog eksklusif. Batas 48 objek termasuk 8 tokoh dan 256 dialog. Rekaman maksimal 18 MB per berkas dan impor JSON maksimal 96 MB.
- Objek di `objects` memakai ID unik. Objek `tokoh` memuat profil `actor` dengan ID yang sama. Naikkan `revision` saat identitas visual berubah. Posisi dalam meter, rotasi dalam derajat. Setiap daftar `keys` dan `shots` wajib mulai pada frame 0 dengan waktu unik dan terurut.
- Pada `lines`, pertahankan `role`, `voiceId`, `audio` Base64 dan `marks` jika rekaman tetap. Penanda bibir dihitung dari awal klip. Saat mengganti audio, perbarui penanda atau gunakan daftar kosong. Data lengkap dan validasi tersedia di [proyek.mjs](frontend/proyek.mjs).
- Tunggu `window.isReady`. Gunakan `await studio.load(data)`, `studio.project()`, `studio.qc()` dan `window.setAnimationTime(detik)`. Simpan revisi ke berkas baru. Jangan menaruh rekaman pribadi di Git.
- Proyek kode V2.x tetap memakai perintah aslinya. Editor mengolah format JSON khususnya dan tidak mengimpor HTML atau skrip bebas.

## Pengujian opsional

Jalankan `python studio/tests/test_studio.py -v` dengan Playwright dan Chromium. Variabel `QC_CHROMIUM` dapat menunjuk ke Chromium lokal. Untuk menguji ekspor FFmpeg jalankan `python studio/backend/render.py --width 768 --out output/kopi.mp4`.
