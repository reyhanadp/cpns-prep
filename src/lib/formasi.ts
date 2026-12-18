export type Dataset = {
  diambil: string;
  event: string[]; pengadaan: string[]; jenis: string[]; instansi: string[]; jabatan: string[]; lokasi: string[]; prodi: string[];
  // [event, pengadaan, jenis, instansi, jabatan, lokasi, jumlah, usiaMin, usiaMax, gajiMin, gajiMax, prodiIdx[]]
  rows: [number, number, number, number, number, number, number, number, number, number, number, number[]][];
};

export const JENJANG = [
  { v: '', label: 'Semua jenjang' },
  { v: 'S-1', label: 'S-1 / Sarjana' },
  { v: 'D-IV', label: 'D-IV' },
  { v: 'D-III', label: 'D-III' },
  { v: 'S-2', label: 'S-2' },
  { v: 'S-3', label: 'S-3' },
  { v: 'SMA', label: 'SMA / SMK / SLTA' },
  { v: 'PROFESI', label: 'Profesi / Dokter / Ners / Spesialis' },
] as const;

export type Filter = {
  umur: string;
  jenjang: string;
  jurusan: string;
  jabatan: string;
  lokasi: string;
  instansi: string;
  pengadaan: string;
  jenis: string;
  urut: 'kebutuhan' | 'gaji' | 'instansi';
};
export const FILTER_AWAL: Filter = { umur: '', jenjang: '', jurusan: '', jabatan: '', lokasi: '', instansi: '', pengadaan: '', jenis: 'UMUM', urut: 'kebutuhan' };

export const jenjangProdi = (p: string): string => {
  if (/^S-1\b/.test(p)) return 'S-1';
  if (/^D-IV\b/.test(p)) return 'D-IV';
  if (/^D-III\b/.test(p)) return 'D-III';
  if (/^S-2\b/.test(p)) return 'S-2';
  if (/^S-3\b/.test(p)) return 'S-3';
  if (/^(SMA|SMK|SLTA|SUPM|MA\b|SMU)/.test(p)) return 'SMA';
  return 'PROFESI';
};

const kata = (s: string) => s.toLowerCase().split(/\s+/).filter(Boolean);

/** Indeks prodi yang cocok jenjang+jurusan. null = tanpa filter pendidikan. */
export function prodiCocok(d: Dataset, jenjang: string, jurusan: string): Set<number> | null {
  const ks = kata(jurusan);
  if (!jenjang && ks.length === 0) return null;
  const set = new Set<number>();
  d.prodi.forEach((p, i) => {
    if (jenjang && jenjangProdi(p) !== jenjang) return;
    const low = p.toLowerCase();
    if (ks.every((k) => low.includes(k))) set.add(i);
  });
  return set;
}

export type Hasil = { idx: number; jumlah: number; gajiMax: number };

export function cari(d: Dataset, f: Filter): Hasil[] {
  const umur = f.umur ? Number(f.umur) : null;
  const prodi = prodiCocok(d, f.jenjang, f.jurusan);
  const kJab = kata(f.jabatan);
  const kLok = kata(f.lokasi);
  const insIdx = f.instansi ? d.instansi.indexOf(f.instansi) : -1;
  const pgIdx = f.pengadaan === 'CPNS' ? -2 : f.pengadaan === 'PPPK' ? -3 : -1;
  const jfIdx = f.jenis ? d.jenis.indexOf(f.jenis) : -1;
  const hasil: Hasil[] = [];
  d.rows.forEach((r, idx) => {
    const [, pg, jf, ins, jab, lok, jumlah, umin, umax, , gmax, ps] = r;
    if (umur !== null && (umur < umin || umur > umax)) return;
    if (insIdx >= 0 && ins !== insIdx) return;
    if (f.jenis && jf !== jfIdx) return;
    if (pgIdx === -2 && d.pengadaan[pg] !== 'CPNS') return;
    if (pgIdx === -3 && !d.pengadaan[pg].startsWith('PPPK')) return;
    if (prodi && !ps.some((p) => prodi.has(p))) return;
    if (kJab.length) { const j = d.jabatan[jab].toLowerCase(); if (!kJab.every((k) => j.includes(k))) return; }
    if (kLok.length) { const l = d.lokasi[lok].toLowerCase(); if (!kLok.every((k) => l.includes(k))) return; }
    hasil.push({ idx, jumlah, gajiMax: gmax });
  });
  if (f.urut === 'kebutuhan') hasil.sort((a, b) => b.jumlah - a.jumlah);
  else if (f.urut === 'gaji') hasil.sort((a, b) => b.gajiMax - a.gajiMax);
  else hasil.sort((a, b) => d.instansi[d.rows[a.idx][3]].localeCompare(d.instansi[d.rows[b.idx][3]]));
  return hasil;
}

export const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`;
