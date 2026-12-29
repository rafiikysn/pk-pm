# Belajar PK & PM

![Vanilla JS](https://img.shields.io/badge/JavaScript-vanilla-f7df1e) ![Tanpa dependensi](https://img.shields.io/badge/dependensi-0-brightgreen) ![Offline](https://img.shields.io/badge/offline-ya-blue)

**Aplikasi web untuk belajar matematika dari dasar, dikemas dalam satu file HTML.** Pembelajaran difokuskan pada pemahaman prosedur penyelesaian, bukan hafalan jawaban.

## Fitur

- **25 pelajaran dalam 8 bab**, dari konsep dasar sampai soal cerita
- **Soal berangka acak** dari lebih dari 100 generator
- **Kartu prosedur:** susun langkah penyelesaian dari ingatan
- **Spaced repetition:** prosedur dicek ulang dengan jarak 1 sampai 60 hari
- **Log Salah:** soal yang keliru dijadwalkan untuk diulang
- **Drill:** 10 sampai 50 soal per pelajaran atau bab
- **Ilustrasi materi** SVG sederhana di pelajaran yang butuh visualisasi
- **Mode terang & gelap** (ikuti sistem, bisa diganti dari tombol di sidebar)
- **Jalan pakai keyboard:** `1`–`4` memilih jawaban, `Enter` lanjut
- **Streak harian** dengan indikator api (dihitung saat menjawab pertama, bukan saat membuka pelajaran)
- ***Tanpa akun dan tanpa pelacakan:*** progres tersimpan di browser

## Memulai

```bash
git clone https://github.com/rafiikysn/PK.git
cd PK
```

Buka `index.html` di browser. Tidak perlu server maupun instalasi.

## Cakupan materi

Urutan belajar: **Bilangan → Aljabar → Geometri → Statistika & Peluang**, karena tiap bab memakai dasar dari bab sebelumnya.

### Pengetahuan Kuantitatif (PK): 17 pelajaran

| Bab | Pelajaran | Topik |
| --- | :---: | --- |
| Bilangan | 4 | Pecahan · desimal, persen, perbandingan · pangkat, akar, KPK, FPB · modulo |
| Aljabar | 6 | Variabel · persamaan linear · SPLDV · persamaan kuadrat · fungsi · barisan dan deret |
| Geometri | 3 | Segitiga dan kesebangunan · segi empat dan lingkaran · bangun ruang dan koordinat |
| Statistika & Peluang | 4 | Ukuran data · peluang · permutasi dan kombinasi · kuartil |

### Penalaran Matematika (PM): 8 pelajaran

| Bab | Pelajaran | Topik |
| --- | :---: | --- |
| Bilangan (soal cerita) | 2 | Persen dan perbandingan · jarak, kecepatan, waktu, laju kerja |
| Geometri & pengukuran | 2 | Skala dan denah · luas dan volume |
| Aljabar (pemodelan) | 2 | Memodelkan soal cerita · fungsi, grafik, tren |
| Data & ketidakpastian | 2 | Tabel, grafik, diagram · peluang dan prediksi |

## Build dan modifikasi

Membutuhkan Python 3. Node.js diperlukan untuk menjalankan uji.

```bash
python3 scripts/build.py
```

Setiap build menguji soal tetap dan 2.000 variasi per generator: pilihan harus 4, kunci jawaban ada di pilihan, pilihan tidak kembar, teks tidak rusak, dan format angka (desimal pakai koma, Rupiah pakai pemisah ribuan) dicek.

Uji UI browser bersifat opsional (keyboard, fokus, streak, rute, tema, dan geometri ilustrasi). Butuh Node 22+ dan Chrome/Chromium/Brave:

```bash
CHROME_BIN=/path/ke/chrome node scripts/uji-ui.mjs
```

Uji ini tidak dipanggil otomatis oleh build supaya build tetap bisa jalan tanpa browser.

Edit file di `src/`, bukan `index.html`.

| Lokasi | Isi |
| --- | --- |
| `src/app.html` | Tampilan, routing, dan penjadwalan |
| `src/data/` | Materi, generator soal, kartu prosedur, dan ilustrasi (`13-ilustrasi.js`) |
| `scripts/build.py` | Menggabungkan `src/` menjadi `index.html` |
| `scripts/uji.js` | Uji otomatis soal |
| `scripts/uji-ui.mjs` | Uji UI browser (opsional) |

Format materi, cara menambah generator, dan jadwal pengulangan dijelaskan di [catatan teknis](docs/TEKNIS.md).

## Keterbatasan

- Progres tidak tersinkron antarperangkat dan hilang jika data browser dihapus.
- Uji otomatis memeriksa struktur dan format, bukan kebenaran hitungan; tinjau manual kalau mengubah generator.
- Soal konsep berteks tetap; hanya urutan pilihannya yang diacak.

Proyek belajar pribadi.
