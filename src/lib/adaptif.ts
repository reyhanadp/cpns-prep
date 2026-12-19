import { useSyncExternalStore } from 'react';
import type { Kategori, Soal } from '../data/types';
import { levelSoal, NAMA_LEVEL, type Level } from '../data/level';
import { kirimNotif } from './game';
import { tulis } from './sync';
import { nilaiSoal } from './scoring';

export type Kemampuan = Record<Kategori, { lv: Level; jendela: (0 | 1)[] }>;

const KEY = 'cpns-adaptif';
export const UKURAN_JENDELA = 6;
export const AMBANG_NAIK = 0.8; // 5 dari 6 benar
export const AMBANG_TURUN = 0.34; // 2 dari 6 atau kurang

export const kemampuanAwal = (): Kemampuan => ({
  TWK: { lv: 1, jendela: [] },
  TIU: { lv: 1, jendela: [] },
  TKP: { lv: 1, jendela: [] },
});

/** Benar untuk keperluan adaptif: TWK/TIU jawaban benar, TKP skor 4 atau 5. */
export const bagusAdaptif = (s: Soal, dipilih: number) => nilaiSoal(s, dipilih) >= (s.kategori === 'TKP' ? 4 : 5);

/**
 * Murni. Hanya jawaban pada soal selevel kemampuan saat ini yang dihitung.
 * Jendela 6 jawaban: akurasi >= 80% naik level, <= 34% turun level, selain itu jendela bergeser.
 */
export function perbarui(k: Kemampuan, kat: Kategori, lvSoal: Level, bagus: boolean): { next: Kemampuan; perubahan: -1 | 0 | 1 } {
  const cur = k[kat];
  if (lvSoal !== cur.lv) return { next: k, perubahan: 0 };
  const jendela = [...cur.jendela, bagus ? 1 : 0] as (0 | 1)[];
  if (jendela.length < UKURAN_JENDELA) return { next: { ...k, [kat]: { lv: cur.lv, jendela } }, perubahan: 0 };
  const akurasi = jendela.reduce<number>((a, x) => a + x, 0) / jendela.length;
  if (akurasi >= AMBANG_NAIK && cur.lv < 5) return { next: { ...k, [kat]: { lv: (cur.lv + 1) as Level, jendela: [] } }, perubahan: 1 };
  if (akurasi <= AMBANG_TURUN && cur.lv > 1) return { next: { ...k, [kat]: { lv: (cur.lv - 1) as Level, jendela: [] } }, perubahan: -1 };
  return { next: { ...k, [kat]: { lv: cur.lv, jendela: jendela.slice(1) } }, perubahan: 0 };
}

function muat(): Kemampuan {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Kemampuan>;
    const a = kemampuanAwal();
    return { TWK: raw.TWK ?? a.TWK, TIU: raw.TIU ?? a.TIU, TKP: raw.TKP ?? a.TKP };
  } catch {
    return kemampuanAwal();
  }
}
let state: Kemampuan = muat();
const subs = new Set<() => void>();
export const useKemampuan = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
export const kemampuanSekarang = () => state;

export function catatAdaptif(s: Soal, bagus: boolean) {
  const { next, perubahan } = perbarui(state, s.kategori, levelSoal[s.id], bagus);
  if (next === state) return;
  state = next;
  tulis(KEY, JSON.stringify(state));
  subs.forEach((f) => f());
  if (perubahan > 0) kirimNotif(`${s.kategori} naik ke ${NAMA_LEVEL[state[s.kategori].lv]}!`, '📈');
  if (perubahan < 0) kirimNotif(`${s.kategori} turun ke ${NAMA_LEVEL[state[s.kategori].lv]}: ulangi dasarnya dulu`, '🧱');
}

export const muatUlangAdaptif = () => { state = muat(); subs.forEach((f) => f()); };
