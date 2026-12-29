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

Streak harian (`S.streak`) ditandai lewat `tandaiHari()` saat jawaban pertama diberikan atau kartu prosedur selesai — bukan saat pelajaran/uji/review dibuka. Membuka lalu menutup halaman tanpa menjawab tidak menaikkan streak.

## Aksesibilitas dan keyboard

- Tombol `1`–`4` divalidasi terhadap jumlah pilihan soal lewat `tanya()`; tombol di luar itu diabaikan dan tidak mencatat jawaban ke Log Salah.
- Setelah menjawab, fokus pindah ke kotak feedback (`.fb`), dan teksnya diumumkan lewat `#live` (`aria-live="polite"`).
- `Enter` melanjutkan ke langkah/soal berikutnya; fokus dipindahkan ke langkah baru, bukan jatuh ke `<body>`.
- Skip-link `Lewati ke konten` memindahkan fokus ke `<main id="app">`; navigasi aktif memakai `aria-current="page"`.

## Uji otomatis

`scripts/uji.js` memeriksa 169 soal tetap dan 2.000 variasi per generator: jumlah pilihan 4, kunci ada di pilihan, pilihan unik, tidak ada `NaN/undefined/Infinity`, desimal memakai koma, dan Rupiah memakai pemisah ribuan. Tes ini tidak menghitung ulang kebenaran matematika soal.

`scripts/uji-ui.mjs` menguji UI di browser nyata (opsional, tidak dipanggil build): guard tombol `1`–`4`, streak saat jawab, perpindahan fokus, `aria-live`, skip-link, rute dan semua pelajaran, tombol tema, overflow horizontal, serta geometri teks 15 ilustrasi di lebar 390 dan 320. Butuh Node 22+ dan Chrome/Chromium/Brave (`CHROME_BIN`).

## Komponen soal bersama

Mode Uji, Review, Cek prosedur, dan Drill memakai komponen yang sama: `jawabKartu()` untuk validasi pilihan, streak, kabar, dan perpindahan fokus; `kartuSoal()` untuk markup kartu soal, pilihan, feedback, dan tombol lanjut; `catatSalah()` untuk mencatat soal keliru ke Log Salah. Pelajaran tetap punya alur sendiri karena jawaban salah boleh dicoba lagi. Kalau merombak tampilan kartu soal, ubah `kartuSoal()` dulu.

## Ilustrasi

Gambar materi ada di `src/data/13-ilustrasi.js` sebagai `window.GAMBAR`, dipetakan per id pelajaran:

```js
window.GAMBAR['pk-bil-1'] = {
  setelah: 0,                 // digambar sesudah langkah ke-0
  ket: 'Keterangan gambar',
  svg: '<svg viewBox="0 0 480 220">…</svg>'
};
```

Ilustrasi tidak menambah langkah, jadi indeks `langkah` dan `GENMAP` tetap aman. Saat ini ada 15 pelajaran bergambar. Warnai SVG lewat class bawaan (`ln`, `ln-ink`, `fill-soft`, `fill-amb`, `fill-blue`, `fill-s2`, `t-ink`, `t-acc`, `dot`, `dot-amb`) supaya ikut tema terang/gelap. Di layar sempit font teks SVG dinaikkan bertahap lewat media query (15–19px di viewBox) agar tetap terbaca saat SVG diperkecil.

## Tema

Tema disimpan di `localStorage` kunci `snbt-tema` (`light` / `dark`), dipasang ke `<html data-theme>`. Kalau belum ada, ikut `prefers-color-scheme`. Semua warna lewat CSS variable di `src/app.html`; warna teks di atas tombol/lencana solid pakai `--solid-ink` dan warna hover tombol utama pakai `--accent-hover` (jangan override warna `.btn` lewat selector tema, karena akan mengalahkan `.btn.ghost`).

## Riwayat drill

Setiap sesi drill disimpan di `S.drillHist` (maksimal 100 sesi terbaru) begitu minimal satu soal terjawab. Satu entri berisi `id`, `waktu`, `target`, `judul`, `sub`, `n`, `dijawab`, `benar`, `salah`, `selesai`, dan `items` (salinan `qid`, soal, pilihan, indeks jawaban, indeks benar, dan `ok`). Sesi yang ditinggal tetap tersimpan; sesi tanpa jawaban tidak dicatat. Detail riwayat menampilkan filter Semua/Salah/Benar. Reset progres menghapus semuanya lewat `localStorage.removeItem(KEY)`.

## Penyimpanan

Seluruh state disimpan sebagai JSON di `localStorage` dengan kunci `snbt700-v1`: `lessons`, `log`, `uji`, `skills`, `pros`, `drillHist`, dan `streak`. Tidak ada backend, akun, atau pelacakan.
