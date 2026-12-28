/* Ilustrasi materi: gambar SVG sederhana, warnanya ikut tema lewat CSS variable.
   Format: window.GAMBAR[idPelajaran] = { setelah: <indeks langkah>, ket: 'keterangan', svg: '<svg ...>' }.
   Digambar sesudah langkah ke-`setelah`, jadi urutan langkah dan GENMAP tidak berubah. */
(function () {
  function T(x, y, s, k) { return '<text x="' + x + '" y="' + y + '"' + (k ? ' class="' + k + '"' : '') + '>' + s + '</text>'; }
  function TC(x, y, s, k) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle"' + (k ? ' class="' + k + '"' : '') + '>' + s + '</text>'; }
  function svg(label, isi) { return '<svg viewBox="0 0 340 170" role="img" aria-label="' + label + '">' + isi + '</svg>'; }

  function barPecahan(x, y, bagian, terisi, label) {
    var w = 200, h = 34, i, g = '<g transform="translate(' + x + ',' + y + ')">' +
      '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="5" class="fill-s2"/>';
    for (i = 0; i < bagian; i++) {
      g += '<rect x="' + (i * w / bagian + 1) + '" y="1" width="' + (w / bagian - 2) + '" height="' + (h - 2) + '" rx="4" ' + (i < terisi ? 'class="fill-soft"' : 'fill="none"') + '/>';
    }
    return g + '<text x="0" y="' + (h + 17) + '">' + label + '</text></g>';
  }

  window.GAMBAR = {
    'pk-bil-1': {
      setelah: 0, ket: 'Satu keseluruhan dibagi 4 bagian sama besar, lalu diambil 3.',
      svg: svg('Pecahan tiga per empat', barPecahan(20, 12, 4, 3, '3/4  →  ambil 3 dari 4') + barPecahan(20, 90, 3, 2, '2/3  →  ambil 2 dari 3'))
    },
    'pk-bil-2': {
      setelah: 0, ket: '25% sama dengan 25 dari 100 kotak, sama dengan 1 dari 4 bagian.',
      svg: svg('Persen dua puluh lima persen', (function () {
        var s = '', i;
        for (i = 0; i < 10; i++) s += '<rect x="' + (20 + i * 30) + '" y="36" width="27" height="34" rx="5" ' + (i < 2 ? 'class="fill-soft"' : 'class="fill-s2"') + '/>';
        return s + T(20, 22, '25% = 0,25 = 1/4', 't-acc') + T(20, 100, '25 kotak dari 100') + T(20, 124, '1 bagian dari 4 sama besar', 't-ink');
      })())
    },
    'pk-alj-2': {
      setelah: 0, ket: 'Persamaan itu timbangan setimbang: apa pun yang dikerjakan ke kiri, harus dikerjakan juga ke kanan.',
      svg: svg('Timbangan tiga x tambah tujuh sama dengan dua puluh dua',
        '<line x1="40" y1="40" x2="300" y2="40" class="ln-ink"/>' +
        '<path d="M170 40 L194 62 L146 62 Z" class="fill-soft"/>' +
        '<line x1="170" y1="62" x2="170" y2="132" class="ln"/>' +
        '<line x1="118" y1="132" x2="222" y2="132" class="ln"/>' +
        '<line x1="70" y1="40" x2="70" y2="64" class="ln"/>' +
        '<line x1="270" y1="40" x2="270" y2="64" class="ln"/>' +
        '<rect x="22" y="64" width="96" height="34" rx="8" class="fill-blue"/>' +
        '<rect x="222" y="64" width="96" height="34" rx="8" class="fill-soft"/>' +
        TC(70, 86, '3x + 7', 't-ink') + TC(270, 86, '22', 't-ink') +
        TC(170, 156, 'kiri = kanan', 't-acc'))
    },
    'pk-alj-5': {
      setelah: 0, ket: 'Grafik y = 2x − 3: m = 2 (kemiringan), c = −3 (titik potong sumbu y).',
      svg: svg('Grafik garis lurus y sama dengan dua x kurang tiga',
        '<line x1="36" y1="80" x2="320" y2="80" class="ln"/>' +
        '<line x1="110" y1="12" x2="110" y2="158" class="ln"/>' +
        T(322, 84, 'x') + T(114, 14, 'y') +
        '<line x1="120" y1="140" x2="288" y2="18" class="ln-ink"/>' +
        '<circle cx="120" cy="140" r="5" class="dot-amb"/>' +
        '<circle cx="204" cy="70" r="5" class="dot"/>' +
        T(128, 154, 'c = −3') + T(210, 88, 'm = 2') +
        T(40, 24, 'naik 2, geser kanan 1', 't-acc'))
    },
    'pk-geo-1': {
      setelah: 0, ket: 'Segitiga siku-siku 6-8-10: sisi miring selalu di depan sudut siku-siku.',
      svg: svg('Segitiga siku-siku sisi enam delapan sepuluh',
        '<path d="M60 132 L60 40 L212 132 Z" class="fill-soft"/>' +
        '<path d="M60 118 h14 v14" class="ln"/>' +
        T(44, 92, '8') + T(136, 152, '6') + T(150, 74, '10', 't-acc') +
        '<text x="70" y="30" class="t-acc">a² + b² = c²</text>')
    },
    'pk-geo-2': {
      setelah: 0, ket: 'Juring adalah potongan lingkaran: luasnya sebanding dengan besar sudutnya.',
      svg: svg('Lingkaran dengan jari-jari dan juring',
        '<circle cx="130" cy="88" r="62" class="fill-s2"/>' +
        '<path d="M130 88 L192 88 A62 62 0 0 1 130 150 Z" class="fill-amb"/>' +
        '<circle cx="130" cy="88" r="3" class="dot"/>' +
        '<line x1="130" y1="88" x2="70" y2="88" class="ln-ink"/>' +
        T(92, 82, 'r') +
        T(210, 60, 'L = πr²', 't-ink') +
        T(210, 88, 'juring =', 't-ink') + T(210, 108, 'θ/360 × πr²') +
        T(210, 134, 'K = 2πr'))
    },
    'pk-geo-3': {
      setelah: 0, ket: 'Tabung: luas alas lingkaran πr² dikalikan tinggi t.',
      svg: svg('Bangun tabung dengan jari-jari dan tinggi',
        '<path d="M58 44 v84 a52 17 0 0 0 104 0 v-84" class="fill-blue"/>' +
        '<ellipse cx="110" cy="44" rx="52" ry="17" class="fill-soft"/>' +
        '<line x1="110" y1="44" x2="162" y2="44" class="ln-ink"/>' + T(140, 36, 'r') +
        '<line x1="196" y1="44" x2="196" y2="128" class="ln"/>' + T(204, 90, 't') +
        T(224, 60, 'V = πr²t', 't-acc') + T(224, 86, 'isi tabung'))
    },
    'pk-sta-2': {
      setelah: 0, ket: 'Dua dadu punya 36 kemungkinan sama besar. Jumlah 7 muncul di 6 kotak.',
      svg: svg('Kisi dua dadu dengan jumlah tujuh', (function () {
        var s = '', i, j;
        for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) {
          s += '<rect x="' + (30 + i * 26) + '" y="' + (20 + j * 20) + '" width="22" height="17" rx="4" ' + (i + j === 5 ? 'class="fill-amb"' : 'class="fill-s2"') + '/>';
        }
        return s + T(200, 56, 'jumlah 7') + T(200, 78, '6 dari 36', 't-acc') + T(200, 100, '= 1/6');
      })())
    },
    'pk-sta-4': {
      setelah: 0, ket: 'Kotak berisi 50% data tengah (Q1 sampai Q3), garis di dalamnya median.',
      svg: svg('Diagram kotak kuartil',
        '<line x1="30" y1="86" x2="310" y2="86" class="ln"/>' +
        '<line x1="70" y1="62" x2="70" y2="110" class="ln"/>' +
        '<line x1="110" y1="62" x2="110" y2="110" class="ln"/>' +
        '<rect x="110" y="56" width="112" height="60" rx="6" class="fill-soft"/>' +
        '<line x1="166" y1="56" x2="166" y2="116" class="ln-ink"/>' +
        '<line x1="222" y1="62" x2="222" y2="110" class="ln"/>' +
        '<line x1="262" y1="62" x2="262" y2="110" class="ln"/>' +
        TC(70, 54, 'Q1') + TC(166, 46, 'Q2') + TC(222, 54, 'Q3') +
        TC(170, 140, 'JIK = Q3 − Q1', 't-acc'))
    },
    'pm-bil-2': {
      setelah: 0, ket: 'Dua benda saling mendekat: kecepatan dijumlah, lalu waktu = jarak ÷ jumlah kecepatan.',
      svg: svg('Dua mobil saling mendekat',
        '<line x1="20" y1="96" x2="320" y2="96" class="ln"/>' +
        '<line x1="20" y1="74" x2="320" y2="74" class="ln"/>' +
        '<rect x="36" y="42" width="56" height="24" rx="7" class="fill-blue"/>' +
        '<rect x="250" y="42" width="56" height="24" rx="7" class="fill-amb"/>' +
        TC(64, 30, 'K₁ = 40') + TC(278, 30, 'K₂ = 50') +
        '<line x1="104" y1="54" x2="140" y2="54" class="ln-ink"/><path d="M134 48 L142 54 L134 60" class="ln-ink"/>' +
        '<line x1="238" y1="54" x2="202" y2="54" class="ln-ink"/><path d="M208 48 L200 54 L208 60" class="ln-ink"/>' +
        TC(170, 92, '180 km', 't-ink') +
        T(20, 132, 'bertemu: W = 180 ÷ (40 + 50) = 2 jam', 't-acc'))
    }
  };
})();
