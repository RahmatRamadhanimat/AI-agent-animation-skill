---
name: voicestudio
description: Buat dialog Indonesia yang ekspresif dan konsisten antarepisode, kelola profil, serta uji transkripsi atau sulih suara melalui VoiceStudio lokal dan OmniVoice GGUF.
---
# Studio suara lokal

Untuk dialog serial lihat [V2.2](../../docs/v22.md). Pakai [profil suara](../voice-dna/SKILL.md) dan baca kolom `spoken` dari [antrean dialog](../indonesian-voice-director/SKILL.md). Simpan hasil per ID baris, kemudian jalankan [sinkronisasi](../auto-lipsync/SKILL.md).

Untuk API, MCP, transkripsi, atau dubbing, buka [kontrak dan alur dari VoiceStudio](references/api.md). Periksa `/health`, `/openapi.json` dan `/v1/audio/voices` di backend yang berjalan. Port lokal bawaan 3900. Gunakan profil yang benar-benar terdaftar. Jangan menganggap nama alias API mewakili aktor tertentu.

## Mengarahkan pemeran

- Simpan profil per **tokoh**, bahasa, model, acuan bersih berizin, transkrip persis, seed dan penilaian take. Simpan WAV mentah di folder proyek lokal. Hindari menjadikan hasil sintesis berulang sebagai acuan generasi berikutnya.
- Uji kalimat santai, terkejut, dan pasrah. Dengarkan pada volume sebanding, lalu pasangkan dengan lawan bicara dan efek. Cocokkan identitas dan dialek, bukan kemiripan volume.
- Masalah yang sering muncul pada episode komedi ialah tokoh terdengar mengantuk sepanjang film. Ambil acuan netral tanpa desah panjang. Jika ada beberapa ekspresi dari profil yang sama, pilih yang mendekati kebutuhan adegan.
- Diksi mengikuti tempat dan umur tokoh. Contoh percakapan warung Jakarta, “Santai aja, Bu! Gue tiup dikit doang!” memakai jeda setelah Bu dan menekan “dikit”. Saat terkejut, “Bu! Ini sambel apaan?!” butuh serangan cepat, kemudian satu jeda. Transkrip sintesis boleh memakai ejaan lisan selama sesuai naskah yang disepakati. Sinkronkan subtitle bila kata berubah.
- Jika pelafalan kurang jelas, uji satu perubahan per take, seperti suku kata, koma, atau acuan. Jangan menaikkan pitch seluruh film untuk mengejar energi. Jaga konsonan akhir dan cek hasil setelah kompresi. Pertahankan take baik saat hanya satu dialog perlu diulang.

## Dua jalur lokal

- Dengan desktop aktif, jalankan `python skills/voicestudio/scripts/suara.py profil`. Lanjutkan dengan `python skills/voicestudio/scripts/suara.py ucap --voice ID --teks "Kipasnya nyala, Bu?" --out local/uji.wav`. Mode ini memakai endpoint lokal kompatibel OpenAI. Untuk backend yang memerlukan autentikasi, gunakan klien resminya.
- Dengan mesin native, jalankan `python skills/voicestudio/scripts/suara.py gguf --bin PATH_RUNTIME --model BASE.gguf --codec TOKENIZER.gguf --acuan local/acuan.wav --transkrip local/acuan.txt --teks "Bu, ada sambal?" --out local/uji.wav --lang id --seed 422 --steps 10`. Gunakan pasangan model dan tokenizer yang sesuai dengan [versi mesin](https://github.com/debpalash/VoiceStudio/blob/main/docs/engines/omnivoice-gguf.md). WAV mono PCM16 24 kHz merupakan pilihan praktis. File model dan aplikasi dipasang terpisah.
- Uji satu klip di CPU sebelum membuat antrean panjang. Pada uji terdahulu, 32 langkah melewati batas 240 detik, sedangkan 8–10 langkah menyelesaikan klip pendek. Kecepatan bergantung perangkat. Cek artikulasi sebelum memilih kualitas final.
- Skrip menolak menimpa hasil. Gunakan nama berurutan seperti `01_pembeli_a.wav` dan `01_pembeli_b.wav`. Serahkan file pilihan dan catatan parameter ke [produksi](../produksi-animasi/SKILL.md).
