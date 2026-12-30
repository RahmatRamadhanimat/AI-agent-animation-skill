---
name: indonesian-voice-director
description: Arahkan dialog Bahasa Indonesia yang ekspresif, perbaiki suara datar atau terlalu lemas, atur aksen dan tempo, pisahkan subtitle dari pelafalan rupiah, persentase dan singkatan, lalu susun antrean rekaman.
---
# Penyutradaraan dialog Indonesia

Baca adegan sebagai percakapan. Untuk setiap baris tentukan siapa yang dituju, apa yang diinginkan tokoh, kata mana yang mendapat tekanan, dan bagaimana lawan bicara menanggapi. Pertahankan ragam bahasa yang diminta. Tentukan bersama konteks apakah tokoh memakai aku, saya, gue, atau sapaan lain.

## Arah yang bisa dimainkan

- **Santai** — ambil napas pendek sebelum menyapa, tekankan tujuan, ringankan akhir. Misalnya pada “Nar, kopi yang bikin melek, dong!”, beri tekanan pada *melek*.
- **Jawaban datar yang lucu** — ucapkan harga seperti transaksi biasa. Tahan senyum hingga reaksi pembeli. Sisakan jeda kecil setelah nominal.
- **Kaget** — satu hentakan pendek lalu diam. Uji ulang bila teriakan kehilangan artikulasi atau timbre berubah jauh.
- **Suara lemas** — kurangi jeda di tengah frasa, perjelas awal konsonan dan naikkan energi pada satu kata penting. Bandingkan take baru dan lama dengan volume setara. Hindari mempercepat semua kalimat sekaligus.
- Untuk aksen tertentu, pilih pemeran atau model yang memang cocok. Uji vokal e pada “melek”, akhiran k, bunyi ng dan ny serta tekanan pertanyaan dengan penutur bahasa sasaran. Penggantian ejaan tidak menjamin dialek yang tepat.

## Menyiapkan teks baca

Gunakan [format dialog](../../examples/v22/dialog.json) dengan waktu awal inklusif dan akhir eksklusif dalam frame. ID setiap baris sekaligus nama dasar berkas WAV. Model sederhana ini mengizinkan satu pembicara per slot. Untuk percakapan yang bersahutan, siapkan jalur terpisah.

- `text` ialah subtitle yang dilihat penonton. Untuk harga, `Rp70.000` dapat dibaca otomatis menjadi “tujuh puluh ribu rupiah”. Angka persen bulat juga didukung.
- `spoken` opsional memberi bacaan persis, misalnya “tujuh puluh ribu” saat subtitle menampilkan harga. Eja angka ambigu seperti jam, nomor telepon dan tanggal secara manual.
- Kamus tingkat proyek seperti `"lexicon":{"HP":"hape","CEO":"si i o"}` peka huruf besar dan kecil. Pencocokan memakai kata utuh.
- `emotion` memilih netral, ramah, penasaran, kaget, kesal, jahil, atau sedih. `direction` ialah catatan pemeranan. Kirim hanya teks baca ke mesin yang tidak memiliki kanal arahan.

```bash
python skills/indonesian-voice-director/scripts/arahan.py examples/v22/dialog.json examples/v22/pemeran.json examples/v22/suara.lock.json output/antrean.json
```

[arahan.py](scripts/arahan.py) memeriksa [kunci suara](../voice-dna/SKILL.md), ID ganda, slot bertabrakan dan kepadatan kata. Tinjau tanda tempo di atas 3,8 kata per detik dengan mendengarkan take aktual. Bandingkan `cacheKey` dengan kunci take lama. Perpindahan slot tidak mewajibkan rekaman ulang bila take tetap muat. Pilih layanan atau rekaman sesuai arahan pengguna. Alat ini tidak memakai kredit. Teruskan hasil ke [sinkronisasi bibir](../auto-lipsync/SKILL.md).
