---
name: cartoon-world
description: Bangun animasi horizontal dengan karakter ilustrasi 2D yang hidup di set 3D menggunakan Three.js, React dan Remotion.
---
# Dunia kartun horizontal

Mulai dari `engine/src/worlds/warung.ts`. Komposisi `warung` adalah contoh lokal 5 detik, 1920×1080, 25 fps. Panggung terdiri dari trotoar, deretan toko, kios dan kipas. Tokoh digambar di kanvas dan mengikuti sudut kamera melalui HeroRig.

Contoh render [Kipas Kedai Buah](../../docs/gaya/warung.mp4). Versi galeri merender kios langsung dengan Three.js. Lihat [kode dan cara render ulang](../../examples/gaya/README.md).

Di folder `engine` jalankan:

```bash
npm ci
npm run check
npm run studio
npx remotion still src/index.ts warung warung.png --frame=66
npx remotion render src/index.ts warung warung.mp4 --concurrency=1
```

Bila Chromium sudah tersedia, pakai `--browser-executable=/path/ke/chromium` yang sesuai. Periksa lisensi Remotion untuk lingkungan penggunaan.

1. Duplikat satu modul dunia. Daftarkan ID, jumlah frame serta daftar model dan tekstur di `src/worlds/index.ts`. Kunci tinggi aset dan posisi tanah sebelum menganimasikan kamera. Komposisi memakai 25 fps. Bila berubah, selaraskan Root.tsx, konstanta FPS di worldsKit, dan kunci waktu gerakan.
2. Tiga lapisan yang disarankan ialah benda pembingkai dekat, area aksi dengan kontak kaki, serta cakrawala dan aktivitas jauh. Pertahankan siluet hero ketika kamera bergerak.
3. Uji komposisi `warung-stills` untuk meninjau awal, tengah dan akhir. Pilih titik fokus dari objek cerita. Pastikan efek kedalaman tidak mengaburkan mata. Jangan menempelkan latar diam ke kamera bergerak.
4. Contoh lokasi lain di folder worlds membutuhkan aset tambahan. Daftarkan hanya aset berizin di `public/assets/manifest.json` dengan skema Manifest di `src/kit/worldsKit.ts`. Simpan kredit dan lisensi. Cek setiap key yang diperlukan sebelum render agar elemen tidak hilang.
5. Gunakan [kontinuitas produksi](../produksi-animasi/SKILL.md) untuk dialog dan [pemeriksaan](../periksa-animasi/SKILL.md) setelah ekspor. Jalur Remotion memakai perintah di atas, terpisah dari renderer halaman HTML.

## Uji hemat memori

Untuk pratinjau di CPU, perintah ini memakai setengah resolusi dan menurunkan rasio piksel internal. Jalankan dari folder `engine`. Sesuaikan lokasi Chromium dengan sistem.

```bash
npx remotion still src/index.ts warung warung.jpg --frame=66 --browser-executable=/usr/bin/chromium --scale=0.5 --gl=swangle --props='{"post":{"dpr":0.5}}' --timeout=180000
```
