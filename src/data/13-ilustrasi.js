/* Ilustrasi materi: SVG sederhana, warna ikut tema lewat CSS variable.
   Kanvas 480x220, koordinat bulat, label di luar bangun supaya tidak menutupi garis.
   Format: window.GAMBAR[idPelajaran] = { setelah: <indeks langkah>, ket: 'keterangan', svg: '<svg ...>' }.
   Digambar sesudah langkah ke-`setelah`, jadi urutan langkah dan GENMAP tidak berubah. */
(function () {
  var W = 480, H = 220;

  function T(x, y, s, k, anchor) {
    return '<text x="' + x + '" y="' + y + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (k ? ' class="' + k + '"' : '') + '>' + s + '</text>';
  }
  function box(x, y, w, h, cls, r) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (r ? ' rx="' + r + '"' : '') + (cls ? ' class="' + cls + '"' : '') + '/>';
  }
  function line(x1, y1, x2, y2, cls) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"' + (cls ? ' class="' + cls + '"' : '') + '/>';
  }
  function dot(x, y, r, cls) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + (cls ? ' class="' + cls + '"' : '') + '/>';
  }
  function svg(label, isi) {
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + label + '" shape-rendering="geometricPrecision">' + isi + '</svg>';
  }
  /* Batang pecahan: total lebar tetap, tiap bagian sama lebar */
  function batang(x, y, w, h, jumlah, terisi) {
    var g = box(x, y, w, h, 'fill-s2', 6), iw = w / jumlah;
    for (var i = 0; i < terisi; i++) {
      g += '<rect x="' + (x + i * iw + 2) + '" y="' + (y + 2) + '" width="' + (iw - 4) + '" height="' + (h - 4) + '" rx="4" class="fill-soft"/>';
    }
    return g;
  }

  window.GAMBAR = {

    'pk-bil-1': {
      setelah: 0, ket: 'Dua batang itu sama panjang. Yang atas dibagi 4 bagian lalu diambil 3; yang bawah dibagi 3 bagian lalu diambil 2.',
      svg: svg('Pecahan tiga per empat dan dua per tiga',
        T(52, 68, '3/4', 't-ink', 'end') + batang(64, 44, 348, 36, 4, 3) + T(238, 100, '3 dari 4 bagian', '', 'middle') +
        T(52, 148, '2/3', 't-ink', 'end') + batang(64, 124, 348, 36, 3, 2) + T(238, 180, '2 dari 3 bagian', '', 'middle'))
    },

    'pk-bil-2': {
      setelah: 0, ket: '25% artinya 25 dari 100 bagian, yaitu 1 dari 4 bagian yang sama besar.',
      svg: svg('Seratus kotak dengan dua puluh lima kotak terisi',
        (function () {
          var s = '', i, j, x0 = 44, y0 = 54, c = 11, gp = 2;
          for (i = 0; i < 10; i++) for (j = 0; j < 10; j++) {
            var on = i < 5 && j < 5;
            s += '<rect x="' + (x0 + i * (c + gp)) + '" y="' + (y0 + j * (c + gp)) + '" width="' + c + '" height="' + c + '" rx="2.5" fill="' + (on ? 'var(--accent)' : 'var(--surface2)') + '"/>';
          }
          return s +
            T(236, 106, '25%', 't-acc') +
            T(236, 132, '25 dari 100 kotak') +
            T(236, 162, '= 1 dari 4 bagian');
        })())
    },

    'pk-alj-2': {
      setelah: 0, ket: 'Persamaan itu timbangan setimbang: apa pun yang dikerjakan ke kiri, harus dikerjakan juga ke kanan.',
      svg: svg('Timbangan dengan 3x + 7 di kiri dan 22 di kanan',
        T(20, 30, 'kiri = kanan', 't-acc') +
        line(80, 74, 400, 74, 'ln-ink') +
        '<path d="M240 74 L258 96 L222 96 Z" class="fill-soft"/>' +
        line(240, 96, 240, 182, 'ln') +
        line(186, 182, 294, 182, 'ln') +
        line(120, 74, 120, 106, 'ln') + line(360, 74, 360, 106, 'ln') +
        box(62, 106, 116, 42, 'fill-blue', 10) +
        box(302, 106, 116, 42, 'fill-soft', 10) +
        T(120, 133, '3x + 7', 't-ink', 'middle') +
        T(360, 133, '22', 't-ink', 'middle'))
    },

    'pk-alj-5': {
      setelah: 0, ket: 'Grafik y = 2x − 3. Dari satu titik ke titik berikutnya: naik 2 satuan, geser kanan 1 satuan.',
      svg: svg('Grafik y = 2x - 3 dengan kemiringan 2',
        T(20, 24, 'naik 2, geser kanan 1 · m = 2', 't-acc') +
        '<path d="M48 120 H450" class="ln"/>' +
        '<path d="M150 196 V42" class="ln"/>' +
        T(458, 124, 'x', '', 'start') + T(142, 50, 'y', '', 'end') +
        '<path d="M105 185 L330 55" class="ln-ink"/>' +
        dot(150, 159, 5, 'dot-amb') + T(162, 180, 'c = −3') +
        '<path d="M262 94 H307 M307 94 V68" class="ln" stroke-dasharray="4 4"/>' +
        T(285, 112, '1', '', 'middle') + T(317, 86, '2', '', 'middle') +
        dot(262, 94, 4, 'dot') + dot(307, 68, 4, 'dot'))
    },

    'pk-geo-1': {
      setelah: 0, ket: 'Sisi miring (10) selalu di depan sudut siku-siku. 6-8-10 adalah kelipatan 3-4-5.',
      svg: svg('Segitiga siku-siku dengan sisi 6, 8, dan 10',
        '<path d="M110 180 V100 L170 180 Z" class="fill-soft"/>' +
        '<path d="M110 166 H124 V180" class="ln"/>' +
        T(98, 144, '8', '', 'end') + T(140, 202, '6', '', 'middle') + T(150, 132, '10', '', 'start') +
        T(240, 92, 'a² + b² = c²', 't-ink') +
        T(240, 122, '6² + 8² = 10²') +
        T(240, 150, '36 + 64 = 100'))
    },

    'pk-geo-2': {
      setelah: 0, ket: 'Juring adalah potongan lingkaran. Luasnya sebanding dengan besar sudutnya terhadap 360°.',
      svg: svg('Lingkaran berjari-jari r dengan satu juring',
        '<circle cx="140" cy="120" r="62" class="fill-s2"/>' +
        '<path d="M140 120 L202 120 A62 62 0 0 1 140 182 Z" class="fill-amb"/>' +
        dot(140, 120, 3.5, 'dot') +
        line(140, 120, 78, 120, 'ln-ink') +
        T(106, 111, 'r', '', 'middle') + T(154, 140, 'θ', '', 'start') +
        T(232, 88, 'L = πr²', 't-ink') +
        T(232, 116, 'K = 2πr') +
        T(232, 158, 'juring = θ/360 × πr²'))
    },

    'pk-geo-3': {
      setelah: 0, ket: 'Volume tabung = luas alas πr² dikalikan tinggi t.',
      svg: svg('Tabung dengan jari-jari r dan tinggi t',
        '<path d="M88 74 V178 A52 16 0 0 0 192 178 V74 Z" class="fill-blue"/>' +
        '<ellipse cx="140" cy="74" rx="52" ry="16" class="fill-soft"/>' +
        line(140, 74, 192, 74, 'ln-ink') +
        T(170, 108, 'r', '', 'start') +
        line(226, 74, 226, 178, 'ln') + line(220, 74, 232, 74, 'ln') + line(220, 178, 232, 178, 'ln') +
        T(238, 132, 't', '', 'start') +
        T(292, 98, 'V = πr²t', 't-ink') +
        T(292, 128, 'LP = 2πr(r + t)') +
        T(292, 160, 'isi tabung'))
    },

    'pk-sta-2': {
      setelah: 0, ket: 'Dua dadu punya 36 kemungkinan. Jumlah 7 muncul di 6 kotak (satu diagonal).',
      svg: svg('Kisi dua dadu dengan enam kotak berjumlah tujuh',
        (function () {
          var s = '', i, j, x0 = 66, y0 = 58, c = 22, gp = 3;
          for (i = 0; i < 6; i++) s += T(x0 + c / 2 + i * (c + gp), y0 - 8, String(i + 1), '', 'middle');
          for (j = 0; j < 6; j++) s += T(x0 - 10, y0 + c / 2 + j * (c + gp) + 4, String(j + 1), '', 'end');
          for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) {
            var on = (i + j === 5);
            s += '<rect x="' + (x0 + i * (c + gp)) + '" y="' + (y0 + j * (c + gp)) + '" width="' + c + '" height="' + c + '" rx="5" ' +
              (on ? 'fill="var(--amberbg)" stroke="var(--amber)" stroke-width="1.6"' : 'fill="var(--surface2)" stroke="var(--line2)" stroke-width="1"') + '/>';
          }
          return s +
            T(250, 102, 'jumlah 7', 't-ink') +
            T(250, 134, '6 dari 36', 't-acc') +
            T(250, 160, '= 1/6');
        })())
    },

    'pk-sta-4': {
      setelah: 0, ket: 'Kotak = 50% data tengah (Q1 sampai Q3). Garis di dalam kotak = median (Q2).',
      svg: svg('Diagram kotak kuartil data 3 5 7 8 9 11 14',
        T(20, 30, 'JIK = Q3 − Q1', 't-acc') +
        line(76, 119, 440, 119, 'ln') +
        line(82, 98, 82, 140, 'ln') + line(434, 98, 434, 140, 'ln') +
        box(146, 84, 192, 70, 'fill-soft', 6) +
        line(242, 84, 242, 154, 'ln-ink') +
        T(146, 72, 'Q1', '', 'middle') + T(242, 72, 'Q2', '', 'middle') + T(338, 72, 'Q3', '', 'middle') +
        (function () {
          var xs = [82, 146, 210, 242, 274, 338, 434], vs = [3, 5, 7, 8, 9, 11, 14], s = '';
          xs.forEach(function (x, i) {
            s += dot(x, 176, 4, 'dot') + T(x, 198, String(vs[i]), '', 'middle');
          });
          return s;
        })())
    },

    'pk-bil-3': {
      setelah: 0, ket: 'Faktor prima 12 = 2² × 3 dan 18 = 2 × 3². FPB ambil faktor yang sama dengan pangkat terkecil; KPK ambil semua faktor dengan pangkat terbesar.',
      svg: svg('Faktor prima 12 dan 18 dengan FPB 6 dan KPK 36',
        T(20, 28, '12 dan 18: faktor prima', 't-ink') +
        T(44, 68, '12', 't-ink', 'end') +
        box(64, 46, 32, 32, 'fill-blue', 7) + T(80, 68, '2', 't-ink', 'middle') +
        box(102, 46, 32, 32, 'fill-s2', 7) + T(118, 68, '2', 't-ink', 'middle') +
        box(140, 46, 32, 32, 'fill-soft', 7) + T(156, 68, '3', 't-ink', 'middle') +
        T(184, 68, '= 2² × 3') +
        T(44, 110, '18', 't-ink', 'end') +
        box(64, 88, 32, 32, 'fill-blue', 7) + T(80, 110, '2', 't-ink', 'middle') +
        box(102, 88, 32, 32, 'fill-soft', 7) + T(118, 110, '3', 't-ink', 'middle') +
        box(140, 88, 32, 32, 'fill-s2', 7) + T(156, 110, '3', 't-ink', 'middle') +
        T(184, 110, '= 2 × 3²') +
        T(20, 160, 'FPB = faktor sama: 2 × 3 = 6', 't-acc') +
        T(20, 196, 'KPK = pangkat terbesar: 2² × 3² = 36', 't-ink'))
    },

    'pk-alj-6': {
      setelah: 0, ket: 'Barisan aritmetika bertambah dengan beda tetap; barisan geometri dikali dengan rasio tetap.',
      svg: svg('Barisan aritmetika beda 3 dan barisan geometri rasio 2',
        (function () {
          var s = '', i, xs = [48, 138, 228, 318, 408], a = [2, 5, 8, 11, 14], g = [3, 6, 12, 24, 48];
          s += T(20, 22, 'Aritmetika: beda +3', 't-ink') + line(38, 76, 440, 76, 'ln');
          for (i = 0; i < xs.length; i++) {
            s += dot(xs[i], 76, 5, 'dot') + T(xs[i], 102, String(a[i]), '', 'middle');
            if (i < xs.length - 1) s += '<path d="M' + (xs[i] + 10) + ' 62 H' + (xs[i + 1] - 16) + ' M' + (xs[i + 1] - 22) + ' 56 L' + (xs[i + 1] - 16) + ' 62 L' + (xs[i + 1] - 22) + ' 68" class="ln"/>' +
              T((xs[i] + xs[i + 1]) / 2, 48, '+3', 't-acc', 'middle');
          }
          s += T(20, 128, 'Geometri: rasio ×2', 't-ink') + line(32, 182, 438, 182, 'ln');
          for (i = 0; i < xs.length; i++) {
            s += dot(xs[i], 182, 5, 'dot-amb') + T(xs[i], 208, String(g[i]), '', 'middle');
            if (i < xs.length - 1) s += '<path d="M' + (xs[i] + 10) + ' 168 H' + (xs[i + 1] - 16) + ' M' + (xs[i + 1] - 22) + ' 162 L' + (xs[i + 1] - 16) + ' 168 L' + (xs[i + 1] - 22) + ' 174" class="ln"/>' +
              T((xs[i] + xs[i + 1]) / 2, 154, '×2', 't-acc', 'middle');
          }
          return s;
        })())
    },

    'pk-sta-3': {
      setelah: 0, ket: 'Dari 3 orang dipilih 2. Kalau urutan penting (permutasi) ada 6 susunan; kalau urutan tidak penting (kombinasi) AB dan BA dihitung satu, jadi 3 tim.',
      svg: svg('Permutasi enam susunan dan kombinasi tiga tim dari tiga orang',
        (function () {
          var s = '', i, L = ['AB', 'BA', 'AC', 'CA', 'BC', 'CB'], R = ['AB', 'AC', 'BC'], xl = [20, 88, 156], xr = [270, 338, 406];
          s += T(20, 24, '3 orang, pilih 2', 't-ink') +
            T(20, 56, 'Permutasi', 't-ink') + T(270, 56, 'Kombinasi', 't-ink') +
            T(20, 84, 'urutan penting') + T(270, 84, 'urutan tidak penting');
          for (i = 0; i < 6; i++) {
            var yy = 98 + (i < 3 ? 0 : 42);
            s += box(xl[i % 3], yy, 60, 32, 'fill-s2', 8) + T(xl[i % 3] + 30, yy + 22, L[i], 't-ink', 'middle');
          }
          for (i = 0; i < 3; i++) s += box(xr[i], 98, 60, 32, 'fill-soft', 8) + T(xr[i] + 30, 120, R[i], 't-ink', 'middle');
          s += T(270, 154, 'AB = BA (satu tim)', 't-acc') +
            T(20, 202, '6 susunan', 't-acc') + T(270, 202, '3 tim', 't-acc');
          return s;
        })())
    },

    'pm-geo-1': {
      setelah: 0, ket: 'Skala 1 : 250.000 berarti 1 cm di peta = 2,5 km di lapangan. Jarak gambar 4 cm dikali 250.000 menjadi 1.000.000 cm = 10 km.',
      svg: svg('Penggaris peta skala 1 banding 250 ribu dengan jarak 4 cm menjadi 10 km',
        T(24, 26, 'Skala 1 : 250.000', 't-ink') +
        T(24, 54, '1 cm di peta = 2,5 km di lapangan') +
        T(156, 84, '4 cm', 't-acc', 'middle') +
        '<path d="M36 98 V90 H276 V98" class="ln-ink"/>' +
        line(36, 110, 396, 110, 'ln') +
        '<path d="M36 110 H276" class="ln-ink"/>' +
        (function () {
          var s = '', i;
          for (i = 0; i <= 6; i++) {
            var x = 36 + i * 60;
            s += line(x, 103, x, 117, 'ln') + T(x, 136, String(i), '', 'middle');
          }
          return s + T(414, 136, 'cm', '', 'start');
        })() +
        T(24, 168, '4 × 250.000 = 1.000.000 cm', 't-acc') +
        T(24, 198, '= 10 km', 't-ink'))
    },

    'pm-data-1': {
      setelah: 0, ket: 'Diagram lingkaran dari 200 siswa: olahraga 40%, musik 25%, baca 20%, lainnya 15%. Satu putaran penuh 360° = 100%.',
      svg: svg('Diagram lingkaran olahraga 40 persen, musik 25 persen, baca 20 persen, lainnya 15 persen',
        '<path d="M140 112 L140 40 A72 72 0 0 1 182.32 170.25 Z" class="fill-blue"/>' +
        '<path d="M140 112 L182.32 170.25 A72 72 0 0 1 81.75 154.32 Z" class="fill-amb"/>' +
        '<path d="M140 112 L81.75 154.32 A72 72 0 0 1 81.75 69.68 Z" class="fill-soft"/>' +
        '<path d="M140 112 L81.75 69.68 A72 72 0 0 1 140 40 Z" class="fill-s2"/>' +
        T(182, 103, '40%', 't-ink', 'middle') +
        T(133, 160, '25%', 't-ink', 'middle') +
        T(96, 117, '20%', 't-ink', 'middle') +
        T(121, 80, '15%', 't-ink', 'middle') +
        box(240, 52, 14, 14, 'fill-blue', 3) + T(264, 66, 'Olahraga 40%') +
        box(240, 82, 14, 14, 'fill-amb', 3) + T(264, 96, 'Musik 25%') +
        box(240, 112, 14, 14, 'fill-soft', 3) + T(264, 126, 'Baca 20%') +
        box(240, 142, 14, 14, 'fill-s2', 3) + T(264, 156, 'Lainnya 15%') +
        T(240, 194, 'total 200 siswa', 't-ink'))
    },

    'pm-bil-2': {
      setelah: 0, ket: 'Dua benda saling mendekat: kecepatannya dijumlah, lalu waktu = jarak ÷ jumlah kecepatan.',
      svg: svg('Dua mobil saling mendekat sejauh 180 km',
        line(36, 96, 444, 96, 'ln') + line(36, 124, 444, 124, 'ln') +
        box(44, 80, 72, 34, 'fill-blue', 9) +
        box(364, 80, 72, 34, 'fill-amb', 9) +
        dot(62, 116, 6, 'ln-ink') + dot(98, 116, 6, 'ln-ink') +
        dot(382, 116, 6, 'ln-ink') + dot(418, 116, 6, 'ln-ink') +
        T(80, 68, 'K₁ = 40', '', 'middle') + T(400, 68, 'K₂ = 50', '', 'middle') +
        line(150, 56, 150, 64, 'ln') + line(330, 56, 330, 64, 'ln') + line(150, 60, 330, 60, 'ln') +
        T(240, 48, '180 km', 't-ink', 'middle') +
        '<path d="M140 110 H200 M200 104 L208 110 L200 116" class="ln-ink"/>' +
        '<path d="M340 110 H280 M280 104 L272 110 L280 116" class="ln-ink"/>' +
        T(240, 170, 'bertemu: W = 180 ÷ (40 + 50) = 2 jam', 't-acc', 'middle') +
        T(240, 198, 'kecepatan dijumlah karena saling mendekat', '', 'middle'))
    }
  };
})();
