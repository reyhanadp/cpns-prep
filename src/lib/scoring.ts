import type { Kategori, Soal } from '../data/types';

export const PASSING_GRADE: Record<Kategori, number> = { TWK: 65, TIU: 80, TKP: 166 };
export const JUMLAH_SIMULASI: Record<Kategori, number> = { TWK: 30, TIU: 35, TKP: 45 };
export const NILAI_MAKS: Record<Kategori, number> = { TWK: 150, TIU: 175, TKP: 225 };
export const DURASI_SIMULASI_MENIT = 100;

/** Jawaban: index opsi dipilih, atau undefined jika kosong. */
export function nilaiSoal(soal: Soal, dipilih: number | undefined): number {
  if (dipilih === undefined) return 0;
  if (soal.kategori === 'TKP') return soal.skor?.[dipilih] ?? 0;
  return dipilih === soal.jawaban ? 5 : 0;
}

export function nilaiMaksSoal(soal: Soal): number {
  return soal.kategori === 'TKP' ? Math.max(...(soal.skor ?? [0])) : 5;
}

export function hitungSkor(soalList: Soal[], jawaban: Record<string, number | undefined>) {
  const skor: Record<Kategori, number> = { TWK: 0, TIU: 0, TKP: 0 };
  for (const s of soalList) skor[s.kategori] += nilaiSoal(s, jawaban[s.id]);
  const lulus = (Object.keys(skor) as Kategori[]).every((k) => skor[k] >= PASSING_GRADE[k]);
  return { skor, total: skor.TWK + skor.TIU + skor.TKP, lulus };
}
