---
name: voice-dna
description: Pertahankan suara tokoh antarepisode. Gunakan untuk mengunci model, ID suara, seed dan acuan, membandingkan profil yang berubah, atau meninjau pergeseran nada serta volume rekaman.
---
# Identitas suara tokoh

Mulai dengan dialog yang disetujui untuk tokoh tersebut. Cocokkan ID tokoh dengan [profil visual](../character-dna/SKILL.md). Cari take yang sudah ada sebelum membuat audio baru. Jangan menebak identitas pemeran dari nama alias layanan.

## Profil dan pemeriksaan

1. Salin [contoh pemeran](../../examples/v22/pemeran.json) ke proyek lokal. Catat bahasa, mesin, model, ID suara atau instruksi desain, karakter pembawaan, revisi dan parameter yang benar-benar dipakai. Pisahkan arahan per kalimat dari identitas dasar.
2. Untuk mesin dengan acuan, tambahkan `"reference":{"audio":"ref/nara.wav","transcript":"ref/nara.txt"}` pada tokoh. Kedua berkas harus berada di bawah folder profil. Gunakan acuan bersih berizin, dengan transkrip persis. Hindari pengulangan kloning dari rekaman sintesis generasi sebelumnya.
3. Dari akar repo, jalankan [identitas.py](scripts/identitas.py) dengan Python 3.10+. Perintah pertama menulis kunci baru, sedangkan perintah kedua membandingkan profil.

```bash
python skills/voice-dna/scripts/identitas.py kunci local/pemeran.json local/suara-r1.lock.json
python skills/voice-dna/scripts/identitas.py periksa local/pemeran.json local/suara-r1.lock.json
```

Kunci menyimpan ID tokoh dan sidik tiap atribut, termasuk isi acuan jika digunakan. Jangan simpan token layanan dalam profil. Simpan materi pribadi di folder lokal. Jika ada perubahan yang disengaja, buat revisi dan kunci baru. Konfigurasi identik belum menjamin suara identik setelah penyedia memperbarui model.

## Menilai take

Dengarkan kalimat berpasangan pada level sebanding. Bandingkan satu kalimat santai dengan kalimat santai lain sebelum menilai reaksi ekstrem. Untuk WAV mono PCM16, gunakan [banding.py](scripts/banding.py) dengan NumPy.

```bash
python skills/voice-dna/scripts/banding.py examples/v22/clips/01-jalu.wav examples/v22/clips/03-jalu.wav
```

Alat ini mengestimasi nada median dari jendela periodik, level RMS aktif dan sampel yang mencapai batas. Perubahan setidaknya lima semiton atau enam dB menjadi tanda dengar ulang. Ukuran ini tidak mengenali pemilik suara. Klip pendek, bisikan, desis dan emosi kuat bisa menyesatkan. Dalam demo, nada Jalu naik ketika kaget. Pertahankan jika terdengar wajar. Untuk perbaikan artikulasi lihat [arahan dialog Indonesia](../indonesian-voice-director/SKILL.md) dan [VoiceStudio](../voicestudio/SKILL.md).
