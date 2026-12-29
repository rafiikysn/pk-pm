#!/usr/bin/env node
// Uji UI browser: keyboard, streak, fokus, rute, tema, dan geometri ilustrasi.
// Butuh Node 22+ (WebSocket bawaan) dan Chrome/Chromium/Brave. Jalankan:
//   CHROME_BIN=/path/ke/chrome node scripts/uji-ui.mjs
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const FILE = pathToFileURL(path.resolve(import.meta.dirname, '..', 'index.html')).href;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const CANDIDATES = [
  process.env.CHROME_BIN,
  '/run/current-system/sw/bin/brave-origin',
  '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
  '/usr/bin/brave-browser', '/usr/bin/brave',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
].filter(Boolean);
const CHROME = CANDIDATES.find(p => existsSync(p));
if (!CHROME) {
  console.error('Browser tidak ditemukan. Set CHROME_BIN ke Chrome/Chromium/Brave.');
  process.exit(2);
}
if (typeof WebSocket === 'undefined') {
  console.error('Node 22+ dibutuhkan (WebSocket bawaan tidak ada).');
  process.exit(2);
}

async function launch({ width = 1280, height = 900 } = {}) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'uji-ui-'));
  const port = 9300 + Math.floor(Math.random() * 400);
  const proc = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    '--disable-extensions', '--no-first-run', '--disable-background-networking',
    '--remote-debugging-port=' + port, '--user-data-dir=' + dir,
    '--window-size=' + width + ',' + height, 'about:blank'
  ], { stdio: 'ignore' });
  let target;
  for (let i = 0; i < 80; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
      target = list.find(t => t.type === 'page');
      if (target) break;
    } catch {}
    await sleep(100);
  }
  if (!target) { proc.kill(); throw new Error('Browser tidak siap'); }

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('WebSocket gagal')); });
  let id = 0;
  const errors = [], pending = new Map(), waiters = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const { res, rej } = pending.get(m.id); pending.delete(m.id);
      m.error ? rej(new Error(m.error.message)) : res(m.result);
    } else if (m.method) {
      if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text || 'exception');
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' '));
      for (let i = waiters.length - 1; i >= 0; i--) {
        if (waiters[i].method === m.method) { waiters[i].res(m.params); waiters.splice(i, 1); }
      }
    }
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const myId = ++id; pending.set(myId, { res, rej });
    ws.send(JSON.stringify({ id: myId, method, params }));
  });
  const once = method => new Promise(res => waiters.push({ method, res }));

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false, screenWidth: width, screenHeight: height });

  return {
    send, errors,
    async goto(url) {
      const loaded = once('Page.loadEventFired');
      await send('Page.navigate', { url });
      await Promise.race([loaded, sleep(4000)]);
      await sleep(180);
    },
    async eval(expression) {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result?.value;
    },
    async key(key, code, keyCode, text) {
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: keyCode, text });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode });
      await sleep(100);
    },
    async viewport(width, height, mobile) {
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile, screenWidth: width, screenHeight: height });
      await sleep(120);
    },
    async close() { try { ws.close(); } catch {} proc.kill(); }
  };
}

const p = await launch();
let lulus = 0, gagal = 0;
const ok = (nama, kondisi, detail = '') => {
  if (kondisi) { lulus++; console.log('ok   ' + nama); }
  else { gagal++; console.log('FAIL ' + nama + (detail ? ' :: ' + detail : '')); }
};
const teks = () => p.eval(`document.getElementById('app').innerText`);
const fresh = async hash => {
  await p.eval(`localStorage.clear(); location.hash=${JSON.stringify(hash)}; location.reload()`);
  await sleep(340);
};
async function keSoal() {
  for (let i = 0; i < 25; i++) {
    if (await p.eval(`!!document.querySelector('.step.qcard')`)) return true;
    const klik = await p.eval(`(function(){var b=document.querySelector('.foot .btn:not(.ghost)');if(!b)return false;b.click();return true;})()`);
    if (!klik) return false;
    await sleep(70);
  }
  return false;
}
const tekanBenar = async expr => {
  const n = await p.eval(expr);
  await p.key(String(n), 'Digit' + n, 48 + n);
  await sleep(150);
  return n;
};

await p.goto(FILE);
await fresh('#/');

// Aksesibilitas dasar
ok('skip-link ada', await p.eval(`!!document.querySelector('.skiplink')`));
ok('satu live region', await p.eval(`document.querySelectorAll('[aria-live]').length===1`));
await p.eval(`document.querySelector('.skiplink').focus()`);
await p.key('Enter', 'Enter', 13, '\r'); await sleep(110);
ok('skip-link fokus ke main tanpa ganti rute', await p.eval(`document.activeElement.id==='app' && location.hash==='#/'`), await p.eval(`document.activeElement.id+' '+location.hash`));

// Pelajaran: streak dan guard keyboard
await fresh('#/pelajaran/pk-bil-1');
ok('buka pelajaran: streak belum naik', await p.eval(`S.streak.hari===0 || S.streak.tgl===''`), await p.eval(`JSON.stringify(S.streak)`));
ok('fokus awal pelajaran bukan body', await p.eval(`document.activeElement!==document.body`), await p.eval(`document.activeElement.id||document.activeElement.tagName`));
await keSoal();
await p.key('5', 'Digit5', 53); await sleep(70);
await p.key('f', 'KeyF', 70); await sleep(70);
ok('pelajaran: tombol 5/f diabaikan', await p.eval(`!document.querySelector('.fb') && Object.keys(S.log).length===0 && L.ans[L.ptr]===undefined`), await p.eval(`JSON.stringify({ans:L.ans,log:Object.keys(S.log).length})`));
await tekanBenar(`(function(){if(!L.mat[L.ptr])L.mat[L.ptr]=materialize(L.les.langkah[L.ptr].qid);return L.mat[L.ptr].benar+1;})()`);
ok('jawab sah: fokus pindah ke feedback', await p.eval(`!!document.querySelector('.fb') && document.activeElement.classList.contains('fb') && L.ans[L.ptr] && L.ans[L.ptr].ok`), await p.eval(`document.activeElement.className`));
ok('streak naik setelah jawab', await p.eval(`S.streak.hari===1 && S.streak.tgl!==''`), await p.eval(`JSON.stringify(S.streak)`));
await sleep(80);
ok('live region diisi setelah jawab', await p.eval(`document.getElementById('live').textContent.length>0`), await p.eval(`document.getElementById('live').textContent`));
const ptr = await p.eval(`L.ptr`);
await p.key('Enter', 'Enter', 13, '\r'); await sleep(150);
ok('Enter lanjut dan fokus ke langkah baru', await p.eval(`L.ptr===${ptr}+1 && document.activeElement.id.startsWith('step-')`), await p.eval(`JSON.stringify({ptr:L.ptr,active:document.activeElement.id})`));

// Uji
await fresh('#/uji/pk-bilangan');
ok('buka uji: streak belum naik', await p.eval(`S.streak.hari===0 && S.streak.tgl===''`));
await p.key('5', 'Digit5', 53); await sleep(70);
ok('uji: tombol 5 diabaikan', await p.eval(`U.chosen===null && !document.querySelector('.fb')`));
for (let i = 0; i < 25; i++) {
  if (await p.eval(`!!document.querySelector('.hero') && !document.querySelector('.opt')`)) break;
  const n = await p.eval(`U.qs[U.i].benar+1`);
  await p.key(String(n), 'Digit' + n, 48 + n);
  await p.key('Enter', 'Enter', 13, '\r'); await sleep(60);
}
ok('uji selesai dan fokus ke hero', await p.eval(`!!document.querySelector('.hero') && document.activeElement.classList.contains('hero')`), await p.eval(`document.activeElement.className`));
ok('uji menaikkan streak saat menjawab', await p.eval(`S.streak.hari===1`));

// Cek
await fresh('#/cek/pk-bil-1');
await p.key('5', 'Digit5', 53); await sleep(70);
ok('cek: tombol 5 diabaikan', await p.eval(`C.chosen===null && !document.querySelector('.fb')`));
await tekanBenar(`C.qs[0].benar+1`);
ok('cek: fokus ke feedback', await p.eval(`!!document.querySelector('.fb') && document.activeElement.classList.contains('fb')`));
await p.key('Enter', 'Enter', 13, '\r'); await sleep(130);
ok('cek lanjut: fokus ke soal berikutnya', await p.eval(`C.i===1 && document.activeElement.classList.contains('qcard')`), await p.eval(`C.i+' '+document.activeElement.className`));

// Drill
await fresh('#/drill/mod:pk-bilangan');
await p.eval(`document.querySelector('.chip.big').click()`); await sleep(230);
await p.key('6', 'Digit6', 54); await sleep(70);
ok('drill: tombol 6 diabaikan', await p.eval(`D && D.chosen===null && !document.querySelector('.fb')`));
const kunciSalah = await p.eval(`((D.qs[0].benar+1)%D.qs[0].pilihan.length)+1`);
await p.key(String(kunciSalah), 'Digit' + kunciSalah, 48 + kunciSalah); await sleep(150);
ok('drill: jawaban salah masuk Log Salah', await p.eval(`D.chosen===${kunciSalah - 1} && D.benar===0 && !!S.log[D.qs[0].qid] && S.log[D.qs[0].qid].jawab===${kunciSalah - 1} && S.log[D.qs[0].qid].modul===D.sub`), await p.eval(`JSON.stringify(S.log[D.qs[0].qid]||null)`));
ok('drill: fokus ke feedback', await p.eval(`!!document.querySelector('.fb') && document.activeElement.classList.contains('fb')`));
await p.key('Enter', 'Enter', 13, '\r'); await sleep(130);
ok('drill lanjut: fokus ke soal berikutnya', await p.eval(`D.i===1 && document.activeElement.classList.contains('qcard')`), await p.eval(`D.i+' '+document.activeElement.className`));

// Review dengan satu entri jatuh tempo
await fresh('#/');
await p.eval(`(function(){
  var les=LESSONS.filter(x=>x.id==='pk-bil-1')[0];
  var st=les.langkah.filter(s=>s.t==='cek'||s.t==='soal')[0];
  var m=materialize(st.qid);
  var S=JSON.parse(localStorage.getItem('snbt700-v1')||'{}');
  S.log=S.log||{};
  S.log[st.qid]={qid:st.qid,q:m.q,pilihan:m.pilihan,benar:m.benar,bahas:m.bahas,lessonId:'pk-bil-1',judul:'Uji',modul:'M',jawab:m.benar,due:Date.now()-1000,tgl:Date.now(),fase:0,ulang:1};
  localStorage.setItem('snbt700-v1',JSON.stringify(S));
  location.hash='#/review'; location.reload();
})()`);
await sleep(340);
await p.key('5', 'Digit5', 53); await sleep(70);
ok('review: tombol 5 diabaikan', await p.eval(`R.chosen===null && !document.querySelector('.fb')`));
await tekanBenar(`R.list[0].benar+1`);
ok('review: fokus ke feedback', await p.eval(`!!document.querySelector('.fb') && document.activeElement.classList.contains('fb')`));
await p.key('Enter', 'Enter', 13, '\r'); await sleep(190);
ok('review selesai dan fokus ke hero', await p.eval(`!!document.querySelector('.hero') && document.activeElement.classList.contains('hero')`), await p.eval(`document.activeElement.className`));

// Prosedur
await fresh('#/prosedur');
await p.eval(`document.querySelector('.lessonrow').click()`); await sleep(230);
ok('buka prosedur: streak belum naik', await p.eval(`S.streak.hari===0 && S.streak.tgl===''`));
for (let i = 0; i < 12; i++) {
  if (await p.eval(`PR.ok`)) break;
  await p.eval(`prPick(PR.order.length)`); await sleep(80);
}
ok('prosedur selesai: streak + fokus sukses', await p.eval(`PR.ok && S.streak.hari===1 && document.activeElement.classList.contains('sukses')`), await p.eval(`JSON.stringify({ok:PR.ok,streak:S.streak,active:document.activeElement.className})`));
ok('prosedur: contoh tertutup default', await p.eval(`PR.ok && document.querySelectorAll('.pcontoh').length===0`));
await p.eval(`document.querySelector('#pstep-0').click()`); await sleep(120);
ok('prosedur: ketuk langkah buka contoh', await p.eval(`document.querySelectorAll('.pcontoh').length===1 && document.querySelector('#pstep-0 .ptog').innerText==='−'`));
await p.eval(`document.querySelector('#pstep-0').click()`); await sleep(120);
ok('prosedur: ketuk lagi tutup contoh', await p.eval(`document.querySelectorAll('.pcontoh').length===0`));

// Beranda: panduan jadi langkah pertama, selesai pindah ke header; tab PM
await fresh('#/');
ok('beranda: cara belajar jadi langkah pertama', await p.eval(`!!document.querySelector('.introlink') && document.querySelector('.js-guide-link').hidden===true`));
await p.eval(`S.lessons['cara-belajar']={selesai:true,skor:100}; save(); refresh(); viewHome();`); await sleep(120);
ok('beranda: cara belajar selesai pindah ke header', await p.eval(`!document.querySelector('.introlink') && document.querySelector('.js-guide-link').hidden===false`));
await p.eval(`document.querySelectorAll('.segbtn')[1].click()`); await sleep(180);
ok('beranda: tab PM ganti modul + aksen', await p.eval(`document.documentElement.dataset.grup==='PM' && !!document.querySelector('.segbtn.pm.on') && document.body.innerText.includes('Data')`));

// Riwayat drill: tercatat setelah 1 jawaban, detail, filter, kembali
await fresh('#/drill');
await p.eval(`startDrill('les:pk-bil-1',10); var it=D.qs[0]; drillPick(it.benar===0?1:0);`); await sleep(160);
ok('drill: sesi tercatat setelah 1 jawaban', await p.eval(`S.drillHist.length===1 && S.drillHist[0].dijawab===1 && S.drillHist[0].salah===1 && S.drillHist[0].items.length===1`), await p.eval(`JSON.stringify(S.drillHist[0]||null)`));
await p.eval(`location.hash='#/'`); await sleep(200);
await p.eval(`location.hash='#/drill'`); await sleep(200);
await p.eval(`document.querySelectorAll('.dtab')[1].click()`); await sleep(150);
ok('riwayat drill: daftar menampilkan sesi', await p.eval(`!!document.querySelector('.hrow') && document.querySelector('.hgroup').innerText==='Hari ini' && document.querySelector('.hbenar').innerText.includes('0 benar')`));
await p.eval(`document.querySelector('.hrow').click()`); await sleep(150);
ok('riwayat drill: detail + filter + kembali', await p.eval(`!!document.querySelector('.backlink') && document.querySelectorAll('.hchip').length===3 && document.querySelectorAll('.hitem').length===1`));
await p.eval(`document.querySelectorAll('.hchip')[2].click()`); await sleep(120);
ok('riwayat drill: filter Benar kosong', await p.eval(`!document.querySelector('.hitem') && document.querySelectorAll('.hchip')[2].classList.contains('on')`));
await p.eval(`document.querySelector('.backlink').click()`); await sleep(120);
ok('riwayat drill: tombol kembali ke daftar', await p.eval(`!document.querySelector('.backlink') && !!document.querySelector('.hrow')`));

// Navigasi, tema, rute
await fresh('#/log');
ok('aria-current di navigasi', await p.eval(`document.querySelector('[data-nav="log"]').getAttribute('aria-current')==='page'`));
await fresh('#/');
const temaAwal = await p.eval(`document.documentElement.dataset.theme`);
await p.eval(`document.querySelector('.themebtn').click()`); await sleep(90);
const tema1 = await p.eval(`document.documentElement.dataset.theme`);
ok('tombol tema mengganti tema dan menyimpan', tema1 !== temaAwal && (await p.eval(`localStorage.getItem('snbt-tema')`)) === tema1, `${temaAwal} -> ${tema1}`);
await p.eval(`document.querySelector('.themebtn').click()`); await sleep(90);
ok('tombol tema bisa balik lagi', (await p.eval(`document.documentElement.dataset.theme`)) === temaAwal);

const rute = ['panduan', 'drill', 'prosedur', 'review', 'log', 'uji/pk-bilangan', 'cek/pk-bil-1', 'pelajaran/pm-data-2'];
let ruteKosong = [];
for (const r of rute) {
  await p.eval(`location.hash='#/${r}'`); await sleep(190);
  if ((await teks()).length < 40) ruteKosong.push(r);
}
ok('semua rute utama merender konten', ruteKosong.length === 0, ruteKosong.join(','));
const ids = await p.eval(`LESSONS.map(l=>l.id)`);
let lesKosong = [];
for (const id of ids) {
  await p.eval(`location.hash='#/pelajaran/${id}'`); await sleep(150);
  if ((await p.eval(`document.getElementById('app').innerText.length`)) < 80) lesKosong.push(id);
}
ok(`${ids.length} pelajaran bisa dibuka`, lesKosong.length === 0, lesKosong.join(','));

// Ilustrasi: geometri teks dan keterbacaan di mobile
const auditIlus = `(function(){
  var svg=document.querySelector('.ilustrasi svg'); if(!svg) return {err:'no svg'};
  var vb=svg.viewBox.baseVal, rect=svg.getBoundingClientRect(), out=[], texts=[].slice.call(svg.querySelectorAll('text'));
  function tb(el){var q=el.getBBox(); return {x:q.x,y:q.y,w:q.width,h:q.height,t:el.textContent};}
  var boxes=texts.map(tb);
  boxes.forEach(function(x){ if(x.x<0||x.y<0||x.x+x.w>vb.width||x.y+x.h>vb.height) out.push('OUT:'+x.t); });
  for(var i=0;i<boxes.length;i++)for(var j=i+1;j<boxes.length;j++){
    var a=boxes[i],c=boxes[j]; if(a.x<c.x+c.w && a.x+a.w>c.x && a.y<c.y+c.h && a.y+a.h>c.y) out.push('TT:'+a.t+'<>'+c.t);
  }
  var fs=parseFloat(getComputedStyle(texts[0]).fontSize);
  return {out:out,w:Math.round(rect.width),visual:+(fs*rect.width/vb.width).toFixed(1)};
})()`;
const gambar = await p.eval(`Object.keys(GAMBAR)`);
let ilusRusak = [], teksKecil = [];
for (const w of [390, 320]) {
  await p.viewport(w, 844, true);
  for (const id of gambar) {
    await p.eval(`location.hash='#/pelajaran/${id}'`); await sleep(190);
    await p.eval(`document.querySelector('.foot .btn:not(.ghost)')?.click()`); await sleep(70);
    const r = await p.eval(auditIlus);
    if (r.err || (r.out && r.out.length)) ilusRusak.push(`${w}/${id}: ${r.err || r.out.join(',')}`);
    if (w === 390 && r.visual < 12) teksKecil.push(`${id}=${r.visual}px`);
  }
}
ok(`${gambar.length} ilustrasi rapi di 390 & 320`, ilusRusak.length === 0, ilusRusak.slice(0, 4).join(' | '));
ok('teks ilustrasi minimal 12px di lebar 390', teksKecil.length === 0, teksKecil.join(','));

await p.viewport(390, 844, true);
let meluber = [];
for (const r of ['', 'drill', 'prosedur', 'log', 'panduan', 'review', 'cek/pk-bil-1', 'uji/pk-bilangan']) {
  await p.eval(`location.hash='#/${r}'`); await sleep(150);
  if (await p.eval(`document.documentElement.scrollWidth>innerWidth`)) meluber.push(r || 'home');
}
ok('tidak ada overflow horizontal di mobile', meluber.length === 0, meluber.join(','));
ok('tidak ada error halaman', p.errors.length === 0, p.errors.slice(0, 3).join(' | '));

await p.close();
console.log(`\n${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
