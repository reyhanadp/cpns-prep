import type { Kategori, Soal } from './types';

// Semua file di twk/, tiu/, tkp/ otomatis terdaftar. Tiap file mengekspor default Soal[].
const modules = import.meta.glob<{ default: Soal[] }>(['./twk/*.ts', './tiu/*.ts', './tkp/*.ts'], { eager: true });

export const semuaSoal: Soal[] = Object.values(modules).flatMap((m) => m.default);

export const KATEGORI: Kategori[] = ['TWK', 'TIU', 'TKP'];

export const NAMA_KATEGORI: Record<Kategori, string> = {
  TWK: 'Tes Wawasan Kebangsaan',
  TIU: 'Tes Intelegensia Umum',
  TKP: 'Tes Karakteristik Pribadi',
};

export const soalPerKategori = (k: Kategori) => semuaSoal.filter((s) => s.kategori === k);

export function daftarSubtes(k: Kategori): { nama: string; jumlah: number }[] {
  const map = new Map<string, number>();
  for (const s of soalPerKategori(k)) map.set(s.subtes, (map.get(s.subtes) ?? 0) + 1);
  return [...map].map(([nama, jumlah]) => ({ nama, jumlah }));
}
