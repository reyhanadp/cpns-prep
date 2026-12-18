// Generator soal TIU numerik & figural. Jalankan: node scripts/gen-numerik.mjs
// Output ditulis statis ke src/data/tiu/*.ts agar build tidak bergantung pada skrip ini.
import { writeFileSync } from 'node:fs';

let seed = 20261218;
const rnd = () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (arr) => arr[ri(0, arr.length - 1)];
const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = ri(0, i); [r[i], r[j]] = [r[j], r[i]]; } return r; };

/** Bangun 5 opsi unik dari jawaban benar + distraktor; kembalikan [opsi, indexBenar]. */
function opsi(benar, distraktor, fmt = String) {
  const set = [];
  const add = (v) => { if (!set.includes(v)) set.push(v); };
  add(benar);
  for (const d of distraktor) { if (set.length < 5) add(d); }
  let k = 1;
  while (set.length < 5) { add(benar + k * (rnd() < 0.5 ? 1 : -1) * ri(1, 3)); k++; if (k > 50) add(benar + 100 + k); }
  const sh = shuffle(set);
  return [sh.map(fmt), sh.indexOf(benar)];
}

const out = { deret: [], hitung: [], cerita: [], banding: [], figural: [] };
const seen = new Set();
const pushU = (k, row) => { const key = k + '|' + (Array.isArray(row) ? row[0] : row.q + row.gambar + JSON.stringify(row.opsi)); if (seen.has(key)) return false; seen.add(key); out[k].push(row); return true; };

// ---------- DERET ANGKA ----------
function deret() {
  const t = ri(0, 6);
  let seq, ans, why;
  if (t === 0) { const a = ri(2, 30), d = ri(2, 9); seq = Array.from({ length: 6 }, (_, i) => a + i * d); why = `Deret aritmetika dengan beda ${d}.`; }
  else if (t === 1) { const a = ri(1, 5), r = ri(2, 4); seq = Array.from({ length: 6 }, (_, i) => a * r ** i); why = `Deret geometri dengan rasio ${r}.`; }
  else if (t === 2) { const a = ri(1, 9), d = ri(1, 4); let cur = a, diff = d; seq = []; for (let i = 0; i < 6; i++) { seq.push(cur); cur += diff; diff += 1; } why = `Beda antar suku bertambah 1 setiap langkah (mulai ${d}).`; }
  else if (t === 3) { const n0 = ri(1, 5); seq = Array.from({ length: 6 }, (_, i) => (n0 + i) ** 2); why = 'Deret bilangan kuadrat berurutan.'; }
  else if (t === 4) { const a = ri(1, 6), b = ri(2, 7); seq = [a, b]; while (seq.length < 6) seq.push(seq[seq.length - 1] + seq[seq.length - 2]); why = 'Setiap suku adalah jumlah dua suku sebelumnya (pola Fibonacci).'; }
  else { const a = ri(5, 20), b = ri(30, 60), d1 = ri(2, 5), d2 = ri(3, 7); seq = []; for (let i = 0; i < 3; i++) { seq.push(a + i * d1); seq.push(b - i * d2); } why = `Dua deret bersilang: suku ganjil naik ${d1}, suku genap turun ${d2}.`; }
  ans = seq[5];
  const shown = seq.slice(0, 5);
  const [op, idx] = opsi(ans, [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans * 2 - shown[4]].filter((x) => x > 0));
  pushU('deret', [`Tentukan angka berikutnya: ${shown.join(', ')}, ...`, op, idx, `${why} Suku ke-6 = ${ans}.`]);
}
for (let g = 0; out.deret.length < 70 && g < 5000; g++) deret();

// ---------- BERHITUNG ----------
function hitung() {
  const t = ri(0, 7);
  let q, ans, why;
  if (t === 0) { const a = ri(12, 60), b = ri(3, 9), c = ri(5, 40); ans = a * b + c; q = `${a} × ${b} + ${c} = ...`; why = `${a} × ${b} = ${a * b}; ditambah ${c} = ${ans}.`; }
  else if (t === 1) { const p = pick([10, 20, 25, 30, 40, 50, 15, 5]), n = pick([40, 60, 80, 120, 200, 240, 300, 400, 500]); ans = (p * n) / 100; q = `${p}% dari ${n} adalah ...`; why = `${p}/100 × ${n} = ${ans}.`; }
  else if (t === 2) { const a = ri(2, 12), b = ri(2, 12); const g = ri(2, 6); const x = a * g, y = b * g; ans = (x * y) / gcd(x, y); q = `KPK dari ${x} dan ${y} adalah ...`; why = `KPK = ${x} × ${y} / FPB(${gcd(x, y)}) = ${ans}.`; }
  else if (t === 3) { const a = ri(2, 12), b = ri(2, 12); const g = ri(2, 8); const x = a * g, y = b * g; ans = gcd(x, y); q = `FPB dari ${x} dan ${y} adalah ...`; why = `Faktor persekutuan terbesar dari ${x} dan ${y} adalah ${ans}.`; }
  else if (t === 4) { const s = ri(5, 30); ans = s; q = `√${s * s} + ${s} − ${s} = ...`; why = `√${s * s} = ${s}.`; }
  else if (t === 5) { const a = ri(3, 20), b = ri(3, 20); ans = a * a - b * b; q = `${a}² − ${b}² = ...`; why = `${a * a} − ${b * b} = ${ans}.`; }
  else if (t === 6) { const a = ri(2, 9), b = ri(2, 9), c = ri(2, 9), d = ri(2, 9); ans = (a * b) - (c * d) + a; q = `(${a} × ${b}) − (${c} × ${d}) + ${a} = ...`; why = `${a * b} − ${c * d} + ${a} = ${ans}.`; }
  else { const a = ri(100, 900), b = ri(100, 900); ans = a + b; q = `${a} + ${b} = ...`; why = `${a} + ${b} = ${ans}.`; }
  const [op, idx] = opsi(ans, [ans + 1, ans - 1, ans + 10, ans - 10, ans + 2, Math.abs(ans) * 2]);
  pushU('hitung', [q, op, idx, why]);
}
function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
for (let g = 0; out.hitung.length < 40 && g < 5000; g++) hitung();

// ---------- SOAL CERITA ----------
function cerita() {
  const t = ri(0, 7);
  let q, ans, why, fmt = String;
  if (t === 0) { const v = pick([40, 50, 60, 72, 80]), h = pick([2, 3, 4, 5]); ans = v * h; q = `Sebuah mobil melaju dengan kecepatan ${v} km/jam selama ${h} jam. Jarak yang ditempuh adalah ... km.`; why = `Jarak = kecepatan × waktu = ${v} × ${h} = ${ans} km.`; }
  else if (t === 1) { const j = pick([120, 150, 180, 240, 300]), v = pick([40, 50, 60]); const w = j / v; if (!Number.isInteger(w)) return cerita(); ans = w; q = `Jarak kota A ke kota B ${j} km. Jika ditempuh dengan kecepatan ${v} km/jam, waktu yang dibutuhkan adalah ... jam.`; why = `Waktu = jarak / kecepatan = ${j}/${v} = ${ans} jam.`; }
  else if (t === 2) { const a = ri(20, 40), selisih = ri(20, 30); ans = a + selisih; q = `Usia Dina ${a} tahun. Usia ibunya ${selisih} tahun lebih tua. Berapa usia ibu Dina?`; why = `${a} + ${selisih} = ${ans}.`; }
  else if (t === 3) { const h = pick([50000, 80000, 100000, 120000, 200000]), p = pick([10, 20, 25, 30]); ans = h - (h * p) / 100; q = `Harga sebuah tas Rp${h.toLocaleString('id-ID')} didiskon ${p}%. Harga yang dibayar adalah Rp...`; why = `Diskon = ${p}% × ${h} = ${(h * p) / 100}. Bayar = ${h} − ${(h * p) / 100} = ${ans}.`; fmt = (v) => v.toLocaleString('id-ID'); }
  else if (t === 4) { const a = pick([6, 8, 10, 12]), b = pick([12, 15, 20, 24]); const tot = (a * b) / (a + b); if (!Number.isInteger(tot)) return cerita(); ans = tot; q = `Andi dapat menyelesaikan suatu pekerjaan dalam ${a} hari, Budi dalam ${b} hari. Jika bekerja bersama, pekerjaan selesai dalam ... hari.`; why = `1/${a} + 1/${b} = ${a + b}/${a * b}; waktu bersama = ${a * b}/${a + b} = ${ans} hari.`; }
  else if (t === 5) { const m = ri(3, 8), n = pick([4, 5, 6, 8]); const rata = ri(60, 90); ans = m * rata; q = `Rata-rata nilai ${m} siswa adalah ${rata}. Jumlah seluruh nilai mereka adalah ...`; why = `Jumlah = rata-rata × banyak data = ${rata} × ${m} = ${ans}.`; void n; }
  else if (t === 6) { const beli = pick([40000, 50000, 80000, 100000]), u = pick([10, 20, 25]); ans = beli + (beli * u) / 100; q = `Seorang pedagang membeli barang seharga Rp${beli.toLocaleString('id-ID')} dan menjualnya dengan untung ${u}%. Harga jual barang tersebut adalah Rp...`; why = `Untung = ${u}% × ${beli} = ${(beli * u) / 100}. Harga jual = ${ans}.`; fmt = (v) => v.toLocaleString('id-ID'); }
  else { const a = ri(2, 5), b = ri(2, 5); const x = ri(2, 6); ans = x * (a + b); q = `Perbandingan kelereng Adi dan Bima adalah ${a} : ${b}. Jika kelereng Adi ${a * x}, jumlah kelereng keduanya adalah ...`; why = `Satu bagian = ${x}. Total bagian ${a + b} → ${x} × ${a + b} = ${ans}.`; }
  const step = t === 3 || t === 6 ? 5000 : 1;
  const [op, idx] = opsi(ans, [ans + step, ans - step, ans + 2 * step, ans - 2 * step, ans * 2, Math.round(ans / 2)].filter((x) => x > 0), fmt);
  pushU('cerita', [q, op, idx, why]);
}
for (let g = 0; out.cerita.length < 40 && g < 5000; g++) cerita();

// ---------- PERBANDINGAN KUANTITATIF ----------
const BANDING = ['P > Q', 'P < Q', 'P = Q', 'Hubungan P dan Q tidak dapat ditentukan', 'P ≥ Q'];
function banding() {
  const a = ri(2, 20), b = ri(2, 20), c = ri(2, 9);
  const t = ri(0, 3);
  let p, q, jawab, why;
  if (t === 0) { p = `${a} × ${c}`; q = `${b} × ${c}`; jawab = a > b ? 0 : a < b ? 1 : 2; why = `P = ${a * c}, Q = ${b * c}.`; }
  else if (t === 1) { p = `${a}² `; q = `${b}²`; jawab = a > b ? 0 : a < b ? 1 : 2; why = `P = ${a * a}, Q = ${b * b}.`; }
  else if (t === 2) { const n = pick([20, 40, 50, 80, 200]); const x = pick([10, 20, 25, 50]); p = `${x}% dari ${n}`; q = `${n / 10}`; const pv = (x * n) / 100, qv = n / 10; jawab = pv > qv ? 0 : pv < qv ? 1 : 2; why = `P = ${pv}, Q = ${qv}.`; }
  else { p = `${a} + ${b}`; q = `${b} + ${a}`; jawab = 2; why = 'Penjumlahan bersifat komutatif sehingga P = Q.'; }
  pushU('banding', [`Bandingkan P dan Q.\nP = ${p}\nQ = ${q}`, BANDING, jawab, why]);
}
for (let g = 0; out.banding.length < 20 && g < 5000; g++) banding();

// ---------- FIGURAL (SVG) ----------
const svg = (inner) => `<svg viewBox="0 0 70 70" width="70" height="70" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2.5">${inner}</svg>`;
const arrow = (deg) => `<g transform="rotate(${deg} 35 35)"><line x1="35" y1="55" x2="35" y2="15"/><polyline points="26,24 35,14 44,24"/></g>`;
const dots = (n) => { const pos = [[20, 20], [50, 20], [20, 50], [50, 50], [35, 35]]; return pos.slice(0, n).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="currentColor"/>`).join(''); };
const poly = (sides, rotate = 0) => { const pts = Array.from({ length: sides }, (_, i) => { const a = ((Math.PI * 2) / sides) * i - Math.PI / 2 + (rotate * Math.PI) / 180; return `${(35 + 24 * Math.cos(a)).toFixed(1)},${(35 + 24 * Math.sin(a)).toFixed(1)}`; }).join(' '); return `<polygon points="${pts}"/>`; };
const strip = (items) => `<div class="fig-strip">${items.map((s) => svg(s)).join('')}<span class="fig-q">?</span></div>`;
const optsFig = (items) => items.map((s) => svg(s));

function figural() {
  const t = ri(0, 5);
  if (t === 0) {
    const step = pick([45, 90]), start = pick([0, 90, 180]);
    const n = ri(3, 4);
    const frames = Array.from({ length: n }, (_, i) => arrow(start + i * step));
    const ansDeg = (start + n * step) % 360;
    const wrongs = [...new Set([0, 45, 90, 135, 180, 225, 270, 315].filter((d) => d !== ansDeg))];
    const chosen = shuffle(wrongs).slice(0, 4);
    const all = shuffle([ansDeg, ...chosen]);
    pushU('figural', { q: `Panah berputar searah jarum jam ${step}° tiap langkah. Gambar manakah yang melengkapi deret?`, gambar: strip(frames), opsi: optsFig(all.map((d) => arrow(d))), jawaban: all.indexOf(ansDeg), why: `Tiap langkah panah berputar ${step}° searah jarum jam, sehingga gambar berikutnya berarah ${ansDeg}°.` });
  } else if (t === 1) {
    const n = ri(1, 3);
    const frames = Array.from({ length: n + 1 > 4 ? 4 : n + 1 }, (_, i) => dots(i + 1));
    const ansN = frames.length + 1;
    if (ansN > 5) return figural();
    const all = shuffle([1, 2, 3, 4, 5].filter((x) => x !== ansN).slice(0, 4).concat(ansN));
    pushU('figural', { q: 'Jumlah titik bertambah satu pada tiap langkah. Gambar manakah yang melengkapi deret?', gambar: strip(frames), opsi: optsFig(all.map((d) => dots(d))), jawaban: all.indexOf(ansN), why: `Jumlah titik naik 1 tiap langkah; gambar berikutnya memiliki ${ansN} titik.` });
  } else if (t === 2) {
    const start = ri(3, 5);
    const frames = Array.from({ length: 3 }, (_, i) => poly(start + i));
    const ansS = start + 3;
    if (ansS > 8) return figural();
    const all = shuffle([3, 4, 5, 6, 7, 8, 9].filter((x) => x !== ansS).slice(0, 4).concat(ansS));
    pushU('figural', { q: 'Jumlah sisi bangun bertambah satu pada tiap langkah. Gambar manakah yang melengkapi deret?', gambar: strip(frames), opsi: optsFig(all.map((d) => poly(d))), jawaban: all.indexOf(ansS), why: `Jumlah sisi bangun naik 1 tiap langkah; gambar berikutnya berbentuk segi-${ansS}.` });
  } else if (t === 3) {
    const c = (f) => `<circle cx="35" cy="35" r="18" ${f ? 'fill="currentColor"' : ''}/>`;
    const sq = (f) => `<rect x="17" y="17" width="36" height="36" ${f ? 'fill="currentColor"' : ''}/>`;
    const tri = (f) => `<polygon points="35,15 55,52 15,52" ${f ? 'fill="currentColor"' : ''}/>`;
    const shape = pick([c, sq, tri]);
    const start = pick([true, false]);
    const n = ri(3, 4);
    const frames = Array.from({ length: n }, (_, i) => shape(i % 2 === 0 ? start : !start));
    const ansFilled = n % 2 === 0 ? start : !start;
    const others = [c, sq, tri].filter((f) => f !== shape);
    const opts = shuffle([shape(ansFilled), shape(!ansFilled), others[0](ansFilled), others[1](!ansFilled), others[1](ansFilled)]);
    pushU('figural', { q: 'Bangun berubah isi/kosong secara bergantian. Gambar manakah yang melengkapi deret?', gambar: strip(frames), opsi: optsFig(opts), jawaban: opts.indexOf(shape(ansFilled)), why: 'Isian bangun berselang-seling (berisi, kosong, berisi, ...), sehingga gambar berikutnya mengikuti pola itu dengan bentuk yang sama.' });
  } else if (t === 4) {
    const r0 = pick([5, 6, 7]), d = pick([3, 4]);
    const circ = (r) => `<circle cx="35" cy="35" r="${r}"/>`;
    const n = ri(3, 4);
    const frames = Array.from({ length: n }, (_, i) => circ(r0 + i * d));
    const ans = r0 + n * d;
    if (ans > 32) return;
    const cand = [...new Set([ans, ans + d, ans - d, ans - 2 * d, ans + 2 * d, ans - 3 * d, ans + 3])].filter((r) => r >= 3 && r <= 33).slice(0, 5);
    if (!cand.includes(ans) || cand.length < 5) return;
    const all = shuffle(cand);
    pushU('figural', { q: `Jari-jari lingkaran bertambah ${d} satuan tiap langkah. Gambar manakah yang melengkapi deret?`, gambar: strip(frames), opsi: optsFig(all.map(circ)), jawaban: all.indexOf(ans), why: `Lingkaran membesar dengan selisih tetap tiap langkah sehingga gambar berikutnya berjari-jari ${ans}.` });
  } else {
    const sides = pick([3, 4, 5, 6]);
    const other = pick([3, 4, 5, 6, 7, 8].filter((x) => x !== sides));
    const rots = shuffle([0, 15, 30, 45, 60, 75, 90, 105]);
    const items = [0, 1, 2, 3].map((i) => poly(sides, rots[i]));
    const odd = poly(other, rots[4]);
    const all = shuffle([...items, odd]);
    if (new Set(all).size < 5) return;
    pushU('figural', { q: 'Empat gambar memuat bangun yang sama (hanya diputar). Gambar manakah yang berbeda dari yang lain?', gambar: '', opsi: optsFig(all), jawaban: all.indexOf(odd), why: `Empat gambar adalah segi-${sides} yang diputar, sedangkan satu gambar berbentuk segi-${other}.` });
  }
}
for (let g = 0; out.figural.length < 45 && g < 5000; g++) figural();

// ---------- TULIS ----------
const q = (s) => JSON.stringify(s);
const rows = (arr) => arr.map((r) => `  [${q(r[0])}, ${JSON.stringify(r[1])}, ${r[2]}, ${q(r[3])}],`).join('\n');
const head = (name, sub, prefix, arr) => `// DIHASILKAN oleh scripts/gen-numerik.mjs — jangan edit tangan.\nimport { buatPG } from '../types';\n\nexport default buatPG('TIU', ${q(sub)}, ${q(prefix)}, [\n${rows(arr)}\n]);\n`;
writeFileSync('src/data/tiu/gen-deret.ts', head('deret', 'Deret Angka', 'tiu-der', out.deret));
writeFileSync('src/data/tiu/gen-berhitung.ts', head('hitung', 'Berhitung', 'tiu-hit', out.hitung));
writeFileSync('src/data/tiu/gen-cerita.ts', head('cerita', 'Soal Cerita', 'tiu-cer', out.cerita));
writeFileSync('src/data/tiu/gen-banding.ts', head('banding', 'Perbandingan Kuantitatif', 'tiu-ban', out.banding));
const fig = out.figural.map((f, i) => `  { id: ${q(`tiu-fig-${String(i + 1).padStart(3, '0')}`)}, kategori: 'TIU', subtes: 'Figural', pertanyaan: ${q(f.q)}, gambar: ${f.gambar ? q(f.gambar) : 'undefined'}, opsi: ${JSON.stringify(f.opsi)}, jawaban: ${f.jawaban}, pembahasan: ${q(f.why)} },`).join('\n');
writeFileSync('src/data/tiu/gen-figural.ts', `// DIHASILKAN oleh scripts/gen-numerik.mjs — jangan edit tangan.\nimport type { Soal } from '../types';\n\nconst data: Soal[] = [\n${fig}\n];\nexport default data;\n`);
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])));
