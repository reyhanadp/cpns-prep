import { useEffect, useState } from 'react';
import { tulis } from './sync';

export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    tulis(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue] as const;
}

export type Riwayat = {
  tanggal: number;
  skor: { TWK: number; TIU: number; TKP: number };
  total: number;
  lulus: boolean;
};

/** Soal yang pernah dijawab salah/kurang (id) — untuk mode ulang soal salah. */
export type Progres = {
  benar: Record<string, true>;
  salah: Record<string, true>;
};
export const PROGRES_KEY = 'cpns-progres';
export const RIWAYAT_KEY = 'cpns-riwayat';
export const progresKosong = (): Progres => ({ benar: {}, salah: {} });
