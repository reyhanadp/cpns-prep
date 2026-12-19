import { semuaSoal } from './index';
import type { Soal } from './types';

export type Level = 1 | 2 | 3 | 4 | 5;
export const NAMA_LEVEL: Record<Level, string> = {
  1: 'Mudah banget',
  2: 'Mudah',
  3: 'Menengah',
  4: 'Sulit',
  5: 'Sulit banget',
};
export const SEMUA_LEVEL: Level[] = [1, 2, 3, 4, 5];

/**
 * Skor kerumitan perkiraan (bukan hasil uji ke peserta sungguhan): soal yang lebih panjang,
 * lebih banyak angka, opsi lebih panjang, pembahasan lebih berlapis, atau menuntut hafalan
 * pasal/UU/tahun dianggap lebih sulit.
 */
export function skorKerumitan(s: Soal): number {
  const angka = s.pertanyaan.match(/\d+(?:[.,]\d+)?/g) ?? [];
  const digit = angka.reduce((a, x) => a + x.length, 0);
  const opsiLen = s.opsi.reduce((a, o) => a + o.length, 0);
  let skor = s.pertanyaan.length + opsiLen * 0.3 + s.pembahasan.length * 0.3 + angka.length * 8 + digit * 2;
  if (s.kategori === 'TWK' && /Pasal|UU\b|Undang-Undang|Tahun\s+\d{4}|\b(19|20)\d{2}\b/.test(s.pertanyaan + s.opsi.join(' '))) skor += 40;
  return skor;
}

/** Level relatif dalam tiap subtes: 20% soal termudah = level 1, ..., 20% tersulit = level 5. */
export function hitungLevel(soal: Soal[]): Record<string, Level> {
  const hasil: Record<string, Level> = {};
  const perSubtes = new Map<string, Soal[]>();
  for (const s of soal) perSubtes.set(`${s.kategori}|${s.subtes}`, [...(perSubtes.get(`${s.kategori}|${s.subtes}`) ?? []), s]);
  for (const grup of perSubtes.values()) {
    const urut = grup.map((s) => ({ s, k: skorKerumitan(s) })).sort((a, b) => a.k - b.k || a.s.id.localeCompare(b.s.id));
    urut.forEach(({ s }, i) => { hasil[s.id] = (Math.floor((i * 5) / urut.length) + 1) as Level; });
  }
  return hasil;
}

export const levelSoal = hitungLevel(semuaSoal);
