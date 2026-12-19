import { describe, expect, it } from 'vitest';
import { semuaSoal, soalPerKategori } from './index';
import { hitungSkor, nilaiSoal } from '../lib/scoring';
import { levelSoal, SEMUA_LEVEL } from './level';

describe('bank soal', () => {
  it('id unik', () => {
    const ids = semuaSoal.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('tiap soal punya 5 opsi tak kosong dan pembahasan', () => {
    for (const s of semuaSoal) {
      expect(s.opsi, s.id).toHaveLength(5);
      expect(s.opsi.every((o) => o.length > 0), s.id).toBe(true);
      expect(s.pembahasan.length, s.id).toBeGreaterThan(5);
      expect(s.pertanyaan.length, s.id).toBeGreaterThan(5);
    }
  });
  it('opsi dalam satu soal unik', () => {
    for (const s of semuaSoal) expect(new Set(s.opsi).size, s.id).toBe(5);
  });
  it('TWK/TIU punya jawaban valid', () => {
    for (const s of semuaSoal.filter((x) => x.kategori !== 'TKP')) {
      expect(s.jawaban, s.id).toBeGreaterThanOrEqual(0);
      expect(s.jawaban, s.id).toBeLessThan(5);
    }
  });
  it('TKP punya skor permutasi 1-5', () => {
    for (const s of soalPerKategori('TKP')) {
      expect([...(s.skor ?? [])].sort(), s.id).toEqual([1, 2, 3, 4, 5]);
    }
  });
  it('cukup soal untuk satu simulasi', () => {
    expect(soalPerKategori('TWK').length).toBeGreaterThanOrEqual(30);
    expect(soalPerKategori('TIU').length).toBeGreaterThanOrEqual(35);
    expect(soalPerKategori('TKP').length).toBeGreaterThanOrEqual(45);
  });
  it('pertanyaan tidak duplikat dalam satu subtes', () => {
    const seen = new Set<string>();
    for (const s of semuaSoal) {
      const key = `${s.subtes}|${s.pertanyaan}|${s.gambar ?? ""}|${s.opsi.join("~")}`;
      expect(seen.has(key), `duplikat: ${s.id} ${s.pertanyaan}`).toBe(false);
      seen.add(key);
    }
  });
});

describe('scoring', () => {
  it('TWK/TIU benar 5, salah 0, kosong 0', () => {
    const s = soalPerKategori('TWK')[0];
    expect(nilaiSoal(s, s.jawaban)).toBe(5);
    expect(nilaiSoal(s, (s.jawaban! + 1) % 5)).toBe(0);
    expect(nilaiSoal(s, undefined)).toBe(0);
  });
  it('TKP memakai skor opsi', () => {
    const s = soalPerKategori('TKP')[0];
    expect(nilaiSoal(s, s.skor!.indexOf(5))).toBe(5);
    expect(nilaiSoal(s, s.skor!.indexOf(1))).toBe(1);
  });
  it('lulus bila semua ambang batas terpenuhi', () => {
    const list = [...soalPerKategori('TWK').slice(0, 30), ...soalPerKategori('TIU').slice(0, 35), ...soalPerKategori('TKP').slice(0, 45)];
    const jawabBenar: Record<string, number> = {};
    for (const s of list) jawabBenar[s.id] = s.kategori === 'TKP' ? s.skor!.indexOf(5) : s.jawaban!;
    const r = hitungSkor(list, jawabBenar);
    expect(r.skor.TWK).toBe(150);
    expect(r.skor.TIU).toBe(175);
    expect(r.skor.TKP).toBe(225);
    expect(r.lulus).toBe(true);
    expect(hitungSkor(list, {}).lulus).toBe(false);
  });
});

import { KARTU } from './hafalan';
describe('kartu hafalan', () => {
  it('id unik dan isi lengkap', () => {
    expect(new Set(KARTU.map((k) => k.id)).size).toBe(KARTU.length);
    for (const k of KARTU) { expect(k.depan.length, k.id).toBeGreaterThan(3); expect(k.belakang.length, k.id).toBeGreaterThan(3); }
  });
  it('tiap soal punya level 1-5 dan tiap kategori memuat semua level', () => {
    for (const s of semuaSoal) expect(SEMUA_LEVEL, s.id).toContain(levelSoal[s.id]);
    for (const k of ['TWK', 'TIU', 'TKP'] as const) {
      const ada = new Set(soalPerKategori(k).map((s) => levelSoal[s.id]));
      expect([...ada].sort(), k).toEqual(SEMUA_LEVEL);
    }
  });
});
