---
name: auto-lipsync
description: Buat gerak bibir per frame dari dialog Indonesia, sinkronkan klip WAV tiap tokoh dengan master audio dan SRT, koreksi bentuk mulut, cegah suara terpotong dan bibir pendengar ikut bergerak.
---
# Sinkronisasi bibir dari dialog

Siapkan [antrean dialog](../indonesian-voice-director/SKILL.md). Gunakan rekaman kering sebelum musik, efek latar atau gema ditambahkan. Namai setiap berkas sesuai ID dialog. Konversi jika perlu dengan `ffmpeg -n -i take.mp3 -ar 24000 -ac 1 -c:a pcm_s16le local/clips/01-jalu.wav`.

## Pilih dan susun

[Alat Python](scripts/sinkron.py) membutuhkan NumPy. Untuk memakai empat klip contoh yang sudah disetujui, jalankan perintah berikut setelah membuat `output/antrean.json`.

```bash
python skills/auto-lipsync/scripts/sinkron.py susun output/antrean.json examples/v22/clips examples/v22/takes.json --out output/audio
```

Di proyek baru, dengarkan setiap take. Jalankan `python skills/auto-lipsync/scripts/sinkron.py pilih output/antrean.json local/clips local/takes-r1.json` untuk menyimpan pilihan. Kemudian jalankan `susun` dengan folder klip dan daftar pilihan itu. Gunakan nama baru setiap revisi. Bila suara atau naskah berubah, buat ulang antrean dan periksa baris yang ditandai sebelum memilih take lagi.

- `audio_master.wav` memuat dialog mono PCM16 24 kHz. Panjangnya mengikuti jumlah frame, dengan jeda antarbaris. Alat memberi fade pendek dan mengatur level dialog. Klip yang melebihi slot ditolak. Sisakan sedikit ruang hening pada awal dan akhir tiap WAV.
- `dialog.srt` mengikuti teks tampilan dan waktu slot. Bila ada jeda panjang di dalam satu baris, pecah menjadi dua baris dengan dua ID.
- `lipsync.json` menyimpan pasangan bentuk dan amplitudo per frame di dalam tiap slot. Gunakan [wajah.mjs](../facial-expression/scripts/wajah.mjs) untuk membacanya. Di luar slot, mulut diam.

## Koreksi penutupan bibir

Alat memperkirakan bukaan dari RMS lokal dan membagi waktu bersuara berdasarkan bobot huruf. Ini perkiraan visual. Ia tidak mengenali fonem langsung dari suara. Untuk close-up, tinjau pada kecepatan setengah dan sisipkan berkas opsional [contoh marker](../../examples/v22/clips/01-jalu.marks.json) di samping WAV dengan nama `<id>.marks.json`.

```json
[{"start":5,"end":7,"shape":"MBP"},{"start":7,"end":10,"shape":"OU"}]
```

Frame dihitung dari awal slot, mulai nol. Batas akhir eksklusif. Gunakan `MBP` untuk bibir rapat, `FV` untuk gigi dan bibir, `A` untuk terbuka, `IE` untuk melebar, `OU` untuk membulat, `MID` untuk transisi dan `REST` untuk diam. Hening tetap mengalahkan marker. Sesuaikan marker bila mengganti take atau FPS. Berkas marker terpisah agar perbaikan animasi tidak memerlukan sintesis ulang.
