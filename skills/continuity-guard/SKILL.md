---
name: continuity-guard
description: Audit draf serial animasi untuk pengetahuan yang bocor, perubahan sifat tanpa alasan, properti berpindah sendiri, hubungan yang tiba-tiba berubah dan konflik yang ditutup terlalu cepat. Gunakan untuk kesinambungan cerita sebelum produksi.
---
# Menjaga kesinambungan

Gunakan [riwayat seri](../series-memory/SKILL.md) sampai nomor sebelum draf. Lakukan audit ini sebelum rekaman, rig dan render.

- **Siapa tahu apa.** Tandai syarat dialog dan tindakan di `needs`. Saat tokoh belajar fakta, isi `learn` beserta bukti. Untuk informasi lisan, isi `source` dan catat setelah penutur selesai. Penutur serta pendengar harus hadir. Jangan memberi semua tokoh pengetahuan yang hanya dimiliki penonton.
- **Motivasi.** Catat pilihan dengan `choice`. Jika tokoh hemat mendadak boros, tulis alasan konkret pada `why` dan tunjukkan pemicunya. Perubahan sekali tidak menghapus watak awal. Untuk perkembangan jangka panjang, rekam perubahan lewat keadaan bernama dan bawa ke episode selanjutnya.
- **Benda dan hubungan.** Gunakan `expect` untuk kondisi awal yang diperlukan dan `set` untuk perpindahan atau perubahan dengan nilai lama, nilai baru serta bukti di layar. Periksa kedua ujung potongan adegan. Gunakan [collision-guard](../collision-guard/SKILL.md) untuk kontak geometris.
- **Janji cerita.** Beri `open` ID tetap, pertanyaan dan tenggat episode. Gunakan `close` saat ada penyelesaian yang tampak. Periksa tenggat lewat di ringkasan penulis.

Jalankan [contoh audit](../../docs/v25.md). Saat muncul konflik, telusuri episode, shot, frame dan sumber terakhir yang tercetak. Perbaiki sebab paling awal di salinan draf lalu jalankan ulang. Jangan menghapus syarat hanya agar lolos pemeriksaan. [Pemeriksa](scripts/kontinuitas.py) membaca anotasi eksplisit. Periksa pula ucapan dan aksi yang belum diberi anotasi.
