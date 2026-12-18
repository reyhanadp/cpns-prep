// Memadatkan data formasi SSCASN (API publik) menjadi public/formasi.json.
// Pakai: node scripts/fetch-formasi.mjs  (unduh + padatkan sekaligus)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
if (!dir) throw new Error('Usage: node scripts/build-formasi.mjs <dir berisi spf-*.json>');

const rows = readdirSync(dir)
  .filter((f) => /^spf-.*\.json$/.test(f))
  .flatMap((f) => JSON.parse(readFileSync(join(dir, f), 'utf-8')).data);

const dict = () => { const m = new Map(); const arr = []; return { arr, id: (v) => { if (!m.has(v)) { m.set(v, arr.length); arr.push(v); } return m.get(v); } }; };
const ev = dict(), pg = dict(), jf = dict(), ins = dict(), jab = dict(), lok = dict(), prg = dict();

const out = rows.map((r) => {
  const progs = (r.nama_pendidikan ?? '').split(' | ').map((p) => p.trim()).filter(Boolean).map((p) => prg.id(p));
  return [
    ev.id(r.nama_event), pg.id(r.jenis_pengadaan), jf.id(r.jenis_formasi), ins.id(r.instansi), jab.id(r.nama_jabatan), lok.id(r.lokasi_formasi),
    r.jumlah ?? 0, r.usia_min ?? 0, r.usia_max ?? 99, r.penghasilan_min ?? 0, r.penghasilan_max ?? 0, progs,
  ];
});

writeFileSync(
  'public/formasi.json',
  JSON.stringify({ diambil: new Date().toISOString().slice(0, 10), event: ev.arr, pengadaan: pg.arr, jenis: jf.arr, instansi: ins.arr, jabatan: jab.arr, lokasi: lok.arr, prodi: prg.arr, rows: out }),
);
console.log('formasi', out.length, 'prodi', prg.arr.length, 'lokasi', lok.arr.length);
