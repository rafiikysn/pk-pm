// Uji soal: kunci jawaban ada di pilihan, pilihan tidak kembar, dan pemetaan generator valid.
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'src', 'data');
const ctx = {};
ctx.window = ctx;
ctx.MODUL = [];
ctx.ADD_MODUL = m => ctx.MODUL.push(m);
vm.createContext(ctx);
fs.readdirSync(dir).filter(f => f.endsWith('.js'))
  .sort((a, b) => parseInt(a) - parseInt(b))
  .forEach(f => vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f }));

const masalah = new Map();
const lapor = (di, apa, s) => { const k = di + ': ' + apa; if (!masalah.has(k)) masalah.set(k, s); };

function periksa(di, s) {
  const pilihan = (s.pilihan || []).map(String);
  const benar = typeof s.benar === 'number' ? pilihan[s.benar] : String(s.benar);
  if (pilihan.length < 2) lapor(di, 'pilihan kurang dari 2', s);
  if (pilihan.length !== 4) lapor(di, 'pilihan bukan 4', s);
  if (!pilihan.includes(benar)) lapor(di, 'kunci tidak ada di pilihan', s);
  if (new Set(pilihan).size !== pilihan.length) lapor(di, 'ada pilihan kembar', s);
  const teks = [s.q, ...pilihan, s.bahas].join(' ');
  if (/undefined|NaN|Infinity/.test(teks)) lapor(di, 'teks rusak', s);
  const titik = (teks.match(/\d+\.\d+/g) || [])
    .filter(t => !/^\d{1,3}(\.\d{3})+$/.test(t) && !/^\d{1,2}\.00$/.test(t));
  if (titik.length) lapor(di, 'desimal pakai titik: ' + titik[0], s);
  if (/Rp\d{4,}\b/.test(teks)) lapor(di, 'Rp tanpa pemisah ribuan', s);
  if (/Rp[−-]/.test(teks)) lapor(di, 'Rp negatif', s);
}

let statis = 0;
const soal = new Set();
ctx.MODUL.forEach(m => m.pelajaran.forEach(p => p.langkah.forEach((l, i) => {
  if (l.t === 'cek' || l.t === 'soal') { statis++; soal.add(p.id + '#' + i); periksa(p.id + '#' + i, l); }
})));

Object.entries(ctx.GENMAP).forEach(([k, n]) => {
  if (!soal.has(k)) lapor(k, 'GENMAP tidak menunjuk ke soal', {});
  if (!ctx.GEN[n]) lapor(k, 'generator "' + n + '" tidak ada', {});
});

const ULANG = 2000;
Object.entries(ctx.GEN).forEach(([n, f]) => {
  for (let i = 0; i < ULANG; i++) {
    try { periksa('generator ' + n, f()); } catch (e) { lapor('generator ' + n, 'error ' + e.message, {}); }
  }
});

masalah.forEach((s, k) => console.log(k, s.q ? '| ' + s.q + ' | ' + JSON.stringify(s.pilihan) + ' | kunci: ' + s.benar : ''));
console.log(`${statis} soal tetap, ${Object.keys(ctx.GEN).length} generator x ${ULANG}: ${masalah.size} masalah`);
process.exit(masalah.size ? 1 : 0);
