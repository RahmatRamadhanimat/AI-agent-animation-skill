---
name: bang-story
description: Kembangkan ide menjadi skenario, daftar shot, storyboard dan jadwal dialog per frame untuk Shorts atau episode serial.
license: MIT
---
# Dari premis ke storyboard

Tentukan siapa menginginkan apa, siapa atau apa yang menghalangi, lalu tindakan yang mengubah situasi. Buat tiap akibat memicu keputusan berikutnya. Untuk komedi, perkenalkan satu aturan absurd melalui benda biasa. Perlihatkan akibatnya sebelum menjelaskan. Akhiri dengan balasan yang mengubah makna lelucon awal.

1. Catat format, target penonton, batas durasi, tokoh dan hal yang sudah diketahui dari episode sebelumnya. Jika pengguna memberi naskah atau dialog persis, tandai bagian yang dikunci.
2. Pisahkan hal yang **terlihat** dari hal yang **terdengar**. Susun tabel durasi, lokasi, tindakan, reaksi, lawan bicara, properti masuk/keluar, kamera, dialog, dan suara. Saat arahan visual berubah, tandai klip terkait untuk diperiksa ulang.
3. Perkirakan durasi awal berdasarkan laju bicara, lalu ukur rekaman asli. Sisakan ruang untuk napas, gestur dan respons. Pindahkan batas shot sebelum mempercepat ucapan. Gunakan rentang frame awal inklusif dan akhir eksklusif.
4. Cek kesinambungan dengan [produksi animasi](../produksi-animasi/SKILL.md). Ekspor rencana lewat `python skills/bang-story/scripts/rencana.py examples/warung.json --out output/rencana` dari akar repo. Lihat CSV dan SRT. Format contoh adalah format kerja portabel, bukan berkas proyek Electron.

Untuk episode berulang, susun [alur sebab dan akibat](../story-intelligence/SKILL.md), buka [ingatan seri](../series-memory/SKILL.md) dan [periksa draf](../continuity-guard/SKILL.md) sebelum menyiapkan shot.

## Jika menggunakan aplikasi Bang Story

Baca hanya bagian yang diperlukan. [Alur produksi](references/alur-produksi.md) membahas langkah ide sampai editor, [model data](references/data-model.md) menjelaskan klip dan revisi, [editor](references/editor-dan-ekspor.md) membahas trim dan ekspor, dan [layanan](references/layanan-ai.md) menjelaskan integrasi opsional. Gunakan [aplikasi asal](https://github.com/bangtutorial/bang-story) bila butuh editor desktop. Jangan kirim naskah ke layanan luar tanpa mengikuti pilihan pengguna.
