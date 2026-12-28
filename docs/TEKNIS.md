# Catatan teknis

## Model data

Materi didaftarkan lewat `ADD_MODUL`. Setiap pelajaran berisi daftar `langkah` dengan tipe:

| Tipe | Isi |
|---|---|
| `p` | Paragraf penjelasan |
| `box` | Rangkuman atau rumus |
| `contoh` | Contoh soal dengan langkah yang dibuka satu per satu |
| `cek`, `soal` | Pilihan ganda dengan pembahasan |

Soal dinamis adalah fungsi yang mengembalikan `{q, pilihan, benar, bahas}`, lalu dipetakan ke soal statis lewat `GENMAP`:

```js
G('modulo', function () {
  var b = H.i(3, 9), n = H.i(20, 99);
  var sisa = String(n % b);
  return {
    q: 'Sisa ' + n + ' dibagi ' + b + ' adalah…',
    pilihan: H.mk(sisa, [String(b - sisa)]),  // jawaban benar + pengecoh
    benar: sisa,
    bahas: n + ' mod ' + b + ' = ' + sisa
  };
});
GENMAP['pk-bil-1#3'] = 'modulo';  // <id pelajaran>#<indeks langkah, mulai dari 0>
```

> **Perhatian:** kunci `GENMAP` dan Log Salah bergantung pada indeks langkah. Menyisipkan langkah di tengah pelajaran akan menggeser pemetaan, jadi tambahkan di akhir atau perbarui kuncinya.

Notasi matematika cukup ditulis sebagai teks (`a/b`, `x^2`, `√(x+1)`), lalu diubah tampilannya oleh `fmt()`.

## Penjadwalan ulang

| Mekanisme | Berhasil | Gagal |
|---|---|---|
| Cek prosedur | Jarak naik: 1 → 3 → 7 → 14 → 30 → 60 hari | Kembali ke 1 hari |
| Log Salah | Jarak naik: 3 → 7 → 14 → 30 hari | Kembali ke 1 hari |

Soal yang baru masuk Log Salah jatuh tempo setelah 1 hari.

## Penyimpanan

Seluruh state disimpan sebagai JSON di `localStorage` dengan kunci `snbt700-v1`: `lessons`, `log`, `uji`, `skills`, `pros`, dan `streak`. Tidak ada backend, akun, atau pelacakan.
