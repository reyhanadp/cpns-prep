import { describe, expect, it } from 'vitest';
import { semuaSoal } from '../data';
import { kemampuanAwal, perbarui, UKURAN_JENDELA } from './adaptif';
import { progresKosong } from './storage';
import { susunSesi } from './sesi';
import { levelSoal } from '../data/level';

const urut = <T,>(a: T[]) => [...a];

describe('adaptif', () => {
  it('naik level setelah 5 dari 6 benar di level yang sama', () => {
    let k = kemampuanAwal();
    let perubahan = 0;
    for (let i = 0; i < UKURAN_JENDELA; i++) ({ next: k, perubahan } = perbarui(k, 'TWK', 1, i !== 2));
    expect(perubahan).toBe(1);
    expect(k.TWK).toEqual({ lv: 2, jendela: [] });
  });
  it('turun bila banyak salah, tapi tidak di bawah level 1', () => {
    let k = kemampuanAwal();
    for (let i = 0; i < UKURAN_JENDELA; i++) k = perbarui(k, 'TIU', 1, false).next;
    expect(k.TIU.lv).toBe(1);
    k = { ...k, TIU: { lv: 3, jendela: [] } };
    for (let i = 0; i < UKURAN_JENDELA; i++) k = perbarui(k, 'TIU', 3, i < 1).next;
    expect(k.TIU.lv).toBe(2);
  });
  it('abaikan jawaban soal beda level', () => {
    const k = kemampuanAwal();
    expect(perbarui(k, 'TKP', 4, true).next).toBe(k);
  });
});

describe('susunSesi', () => {
  it('10 soal unik: 3 TWK, 3 TIU, 4 TKP, tanpa riwayat', () => {
    const ids = susunSesi(kemampuanAwal(), progresKosong(), semuaSoal, urut);
    expect(ids).toHaveLength(10);
    expect(new Set(ids).size).toBe(10);
    const kat = ids.map((id) => semuaSoal.find((s) => s.id === id)!.kategori);
    expect(kat.filter((x) => x === 'TWK')).toHaveLength(3);
    expect(kat.filter((x) => x === 'TIU')).toHaveLength(3);
    expect(kat.filter((x) => x === 'TKP')).toHaveLength(4);
  });
  it('menyertakan paling banyak 3 soal yang dulu salah, total tetap 10', () => {
    const salah = Object.fromEntries(semuaSoal.slice(0, 40).map((s) => [s.id, true as const]));
    const ids = susunSesi(kemampuanAwal(), { benar: {}, salah }, semuaSoal, urut);
    expect(ids).toHaveLength(10);
    expect(ids.filter((id) => salah[id])).toHaveLength(3);
  });
  it('soal baru mengikuti level kemampuan', () => {
    const k = { ...kemampuanAwal(), TIU: { lv: 4 as const, jendela: [] } };
    const ids = susunSesi(k, progresKosong(), semuaSoal, urut).filter((id) => id.startsWith(semuaSoal.find((s) => s.kategori === 'TIU')!.id.split('-')[0]));
    for (const id of ids) expect(levelSoal[id]).toBe(4);
  });
});
