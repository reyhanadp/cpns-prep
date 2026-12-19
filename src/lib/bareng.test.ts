import { describe, expect, it } from 'vitest';
import { awalMinggu, ringkasRentang, streakBersama, tambahHari, type Aktivitas } from './bareng';

const r = (user_id: string, tanggal: string, soal: number, xp = soal * 10): Aktivitas => ({ user_id, tanggal, soal, xp });

describe('bareng', () => {
  it('awalMinggu = Senin', () => {
    expect(awalMinggu('2026-12-21')).toBe('2026-12-21'); // Senin
    expect(awalMinggu('2026-12-27')).toBe('2026-12-21'); // Minggu
    expect(awalMinggu('2026-12-19')).toBe('2026-12-14'); // Sabtu
  });
  it('ringkasRentang menjumlah per user dalam rentang', () => {
    const rows = [r('a', '2026-12-14', 5), r('a', '2026-12-15', 7), r('b', '2026-12-15', 3), r('a', '2026-12-13', 99)];
    const s = ringkasRentang(rows, '2026-12-14', '2026-12-20');
    expect(s.a).toEqual({ soal: 12, xp: 120 });
    expect(s.b.soal).toBe(3);
  });
  it('streak butuh 2 akun, hari ini belum lengkap dihitung dari kemarin', () => {
    expect(streakBersama([r('a', '2026-12-19', 20)], '2026-12-19').streak).toBe(0);
    const rows = [r('a', '2026-12-17', 10), r('b', '2026-12-17', 12), r('a', '2026-12-18', 10), r('b', '2026-12-18', 10), r('a', '2026-12-19', 10)];
    const s = streakBersama(rows, '2026-12-19');
    expect(s).toMatchObject({ streak: 2, hariIniLengkap: false, pasangan: 2 });
    const t = streakBersama([...rows, r('b', '2026-12-19', 15)], '2026-12-19');
    expect(t).toMatchObject({ streak: 3, hariIniLengkap: true });
  });
  it('streak putus bila salah satu kurang', () => {
    const rows = [r('a', '2026-12-17', 10), r('b', '2026-12-17', 9), r('a', '2026-12-18', 10), r('b', '2026-12-18', 10)];
    expect(streakBersama(rows, '2026-12-19').streak).toBe(1);
  });
  it('tambahHari lintas bulan', () => { expect(tambahHari('2026-12-31', 1)).toBe('2027-01-01'); });
});
