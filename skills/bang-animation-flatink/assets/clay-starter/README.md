# Pravisualisasi kamera

Jalankan `python serve.py 8770` di folder ini dan buka http://localhost:8770/. Tekan spasi untuk jeda dan panah untuk maju atau mundur satu frame.

Contoh 15 detik memakai tiga sudut kamera di tangga, lampu dan jendela. Edit `SHOTS` di `index.html`. Fungsi `chars(t)` dan `cam(t)` menerima waktu lokal per potongan. Salin [legenda](LEGEND.md) untuk menyepakati warna tiap subjek.

Di konsol, gunakan `clay.setTime(3.5)`, `clay.sheet([0.5,2,4])` dan `clay.clipReport()`. Periksa jarak terhadap pagar tangga, jangkauan lengan dan kedua sisi bingkai vertikal. Folder `lib` menyimpan Three.js beserta lisensinya.
