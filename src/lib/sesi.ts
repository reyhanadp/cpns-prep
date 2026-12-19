import { semuaSoal } from '../data';
import { levelSoal, type Level } from '../data/level';
import type { Kategori, Soal } from '../data/types';
import type { Kemampuan } from './adaptif';
import { shuffle } from './shuffle';
import type { Progres } from './storage';

export type SesiHari = {
  tanggal: string;
  ids: string[];
  jawab: Record<string, number>;
  selesai: boolean;
  lvAwal: Record<Kategori, Level>;
};
export const SESI_KEY = 'cpns-sesi';
export const sesiKosong = (): SesiHari => ({ tanggal: '', ids: [], jawab: {}, selesai: false, lvAwal: { TWK: 1, TIU: 1, TKP: 1 } });

const KUOTA: Record<Kategori, number> = { TWK: 3, TIU: 3, TKP: 4 };
const MAKS_ULANG = 3;

/**
 * Susun 10 soal: sampai 3 soal yang dulu salah (ulang), sisanya soal baru setara kemampuan
 * per jenis (3 TWK, 3 TIU, 4 TKP). Soal yang belum pernah dikerjakan didahulukan.
 * Kalau soal selevel habis, ambil dari level terdekat.
 */
export function susunSesi(k: Kemampuan, progres: Progres, soal: Soal[] = semuaSoal, acak: <T>(a: T[]) => T[] = shuffle): string[] {
  const salah = acak(soal.filter((s) => progres.salah[s.id])).slice(0, MAKS_ULANG);
  const dipakai = new Set(salah.map((s) => s.id));
  const hasil: Soal[] = [...salah];
  for (const kat of Object.keys(KUOTA) as Kategori[]) {
    const butuh = KUOTA[kat] - salah.filter((s) => s.kategori === kat).length;
    if (butuh <= 0) continue;
    const pool = soal.filter((s) => s.kategori === kat && !dipakai.has(s.id));
    const lv = k[kat].lv;
    const urut: Soal[] = [];
    for (let d = 0; d <= 4; d++) {
      for (const l of new Set([lv - d, lv + d])) {
        if (l < 1 || l > 5) continue;
        const grup = pool.filter((s) => levelSoal[s.id] === l);
        const baru = acak(grup.filter((s) => !progres.benar[s.id] && !progres.salah[s.id]));
        const lama = acak(grup.filter((s) => progres.benar[s.id] || progres.salah[s.id]));
        urut.push(...baru, ...lama);
      }
    }
    for (const s of urut.slice(0, butuh)) { hasil.push(s); dipakai.add(s.id); }
  }
  return acak(hasil).map((s) => s.id);
}
