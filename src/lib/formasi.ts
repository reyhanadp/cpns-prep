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

export const BIDANG: { id: string; label: string; kata: string[]; jabatan?: string[] }[] = [
  { id: 'it', label: 'IT / Developer / Komputer', kata: ['informatika', 'ilmu komputer', 'sistem informasi', 'teknologi informasi', 'teknik komputer', 'rekayasa perangkat lunak', 'sains data', 'ilmu data', 'keamanan siber'], jabatan: ['komputer', 'teknologi informasi', 'informatika', 'sandi', 'siber', 'data', 'spbe', 'sistem informasi', 'pengembang aplikasi'] },
  { id: 'hukum', label: 'Hukum', kata: ['hukum'], jabatan: ['hukum', 'perancang peraturan', 'peraturan perundang'] },
  { id: 'keuangan', label: 'Akuntansi / Keuangan / Ekonomi', kata: ['akuntansi', 'keuangan', 'ekonomi', 'perbankan'] },
  { id: 'manajemen', label: 'Manajemen / Administrasi / Pemerintahan', kata: ['manajemen', 'administrasi', 'ilmu pemerintahan', 'ilmu politik', 'kebijakan publik'] },
  { id: 'statistik', label: 'Statistik / Matematika', kata: ['statistik', 'matematika', 'aktuaria'], jabatan: ['statistisi', 'statistik'] },
  { id: 'sipil', label: 'Teknik Sipil / Arsitektur / Wilayah', kata: ['teknik sipil', 'arsitektur', 'perencanaan wilayah', 'planologi', 'teknik lingkungan'] },
  { id: 'teknik', label: 'Teknik Elektro / Mesin / Industri', kata: ['teknik elektro', 'teknik mesin', 'teknik industri', 'teknik kimia', 'elektronika', 'telekomunikasi'] },
  { id: 'kesehatan', label: 'Kesehatan / Kedokteran / Farmasi', kata: ['kedokteran', 'keperawatan', 'kesehatan masyarakat', 'farmasi', 'gizi', 'kebidanan', 'ners'] },
  { id: 'pendidikan', label: 'Pendidikan / Guru', kata: ['pendidikan'] },
  { id: 'agro', label: 'Pertanian / Kehutanan / Kelautan', kata: ['pertanian', 'kehutanan', 'perikanan', 'kelautan', 'peternakan', 'agribisnis', 'agroteknologi'] },
  { id: 'komunikasi', label: 'Komunikasi / Humas / Bahasa', kata: ['komunikasi', 'hubungan masyarakat', 'jurnalistik', 'sastra', 'bahasa'] },
  { id: 'psikologi', label: 'Psikologi / Sosial', kata: ['psikologi', 'sosiologi', 'kesejahteraan sosial', 'antropologi'] },
];

export type Filter = {
  umur: string;
  bidang: string; // id dari BIDANG, '' = pakai kolom jurusan
  jenjang: string;
  jurusan: string;
  jabatan: string;
  lokasi: string;
  provinsi: string; // '' = semua; nama provinsi hasil tebakan (lihat wilayah.ts)
  instansi: string;
  pengadaan: string;
  jenis: string;
  urut: 'kebutuhan' | 'gaji' | 'instansi';
  inti: boolean; // hanya jabatan inti bidang terpilih
};
export const FILTER_AWAL: Filter = { umur: '', bidang: '', jenjang: 'S-1', jurusan: '', jabatan: '', lokasi: '', provinsi: '', instansi: '', pengadaan: 'CPNS', jenis: 'UMUM', urut: 'kebutuhan', inti: false };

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
export function prodiCocok(d: Dataset, jenjang: string, jurusan: string, bidang = ''): Set<number> | null {
  const ks = kata(jurusan);
  const preset = BIDANG.find((b) => b.id === bidang)?.kata ?? null;
  if (!jenjang && ks.length === 0 && !preset) return null;
  const set = new Set<number>();
  d.prodi.forEach((p, i) => {
    if (jenjang && jenjangProdi(p) !== jenjang) return;
    const low = p.toLowerCase();
    if (preset ? preset.some((k) => low.includes(k)) : ks.every((k) => low.includes(k))) set.add(i);
  });
  return set;
}

export type Hasil = { idx: number; jumlah: number; gajiMax: number };

/** info = hasil infoLokasi(d.lokasi): provinsi tebakan + teks pencarian tambahan per indeks lokasi. */
export function cari(d: Dataset, f: Filter, info?: { prov: string; teks: string }[]): Hasil[] {
  const umur = f.umur ? Number(f.umur) : null;
  const prodi = prodiCocok(d, f.jenjang, f.jurusan, f.bidang);
  const kJab = kata(f.jabatan);
  const jabInti = f.inti ? (BIDANG.find((b) => b.id === f.bidang)?.jabatan ?? null) : null;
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
    if (jabInti) { const j = d.jabatan[jab].toLowerCase(); if (!jabInti.some((k) => j.includes(k))) return; }
    if (f.provinsi && info && info[lok].prov !== f.provinsi) return;
    if (kLok.length) { const l = `${d.lokasi[lok]} ${info?.[lok].teks ?? ''}`.toLowerCase(); if (!kLok.every((k) => l.includes(k))) return; }
    hasil.push({ idx, jumlah, gajiMax: gmax });
  });
  if (f.urut === 'kebutuhan') hasil.sort((a, b) => b.jumlah - a.jumlah);
  else if (f.urut === 'gaji') hasil.sort((a, b) => b.gajiMax - a.gajiMax);
  else hasil.sort((a, b) => d.instansi[d.rows[a.idx][3]].localeCompare(d.instansi[d.rows[b.idx][3]]));
  return hasil;
}

export const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`;
