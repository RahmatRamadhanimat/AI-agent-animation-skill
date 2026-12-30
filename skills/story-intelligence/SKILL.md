---
name: story-intelligence
description: Rancang alur episode animasi yang terhubung oleh keputusan tokoh, sebab dan akibat. Gunakan untuk cerita terasa acak, revisi naskah serial atau menyiapkan shot dan dialog dari satu timeline.
---
# Menulis episode yang saling terhubung

Mulai dengan tindakan konkret. Contoh untuk komedi Kedai Sore, Jalu mematahkan ujung es agar muat di gelas. Kasir menghitung dua bongkah sehingga uang ongkosnya terancam habis. Sekarang Jalu punya alasan untuk menyatukannya kembali.

1. Baca [bekal episode](../series-memory/SKILL.md) sampai episode sebelumnya. Catat tujuan, hambatan dan keputusan yang dapat diambil tokoh. Pertahankan dialog yang dikunci pengguna. Pilih pembuka sesuai situasi tokoh dan kebiasaan seri.
2. Buat satu baris per shot. Pisahkan `action` yang tampak dari `result` yang berubah. Isi `cause` dengan ID shot terdahulu yang memicu tindakan itu. Shot pertama memakai daftar kosong. Jika cerita bercabang, sambungkan cabang saat bertemu. Untuk adegan yang bisa dihapus tanpa mengubah akhir, uji apakah ada reaksi, informasi atau pilihan penting yang kurang.
3. Periksa dari sudut pandang tiap tokoh. Tandai fakta yang dibutuhkan dialog atau keputusan dengan `needs`. Perlihatkan cara tokoh memperoleh informasi sebelum dipakai. Catat konsekuensi yang berpindah episode dengan [continuity-guard](../continuity-guard/SKILL.md).
4. Sisakan waktu untuk respons tanpa kata. Tinjau jeda, siapa yang melihat benda, dan siapa yang bereaksi sebelum pindah kamera. Akhiri dengan konsekuensi nyata. Catat utang cerita yang sengaja belum dibayar.
5. Ikuti [format V2.5](../../docs/v25.md) dan jalankan [alat seri](../../tools/seri.py) untuk membangun naskah, daftar shot dan SRT dari satu sumber. Baca naskah keras-keras, uji alasan tokoh dan sesuaikan durasi dengan hasil rekaman.

[Validator](scripts/alur.py) memeriksa rujukan, cabang, pemeran dan waktu. Nilai sendiri apakah hubungan itu meyakinkan dan lucu. Untuk pengerjaan satu naskah tanpa riwayat seri, gunakan [bang-story](../bang-story/SKILL.md) langsung.
