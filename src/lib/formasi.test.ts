import { describe, expect, it } from 'vitest';
import { FILTER_AWAL, cari, jenjangProdi, type Dataset } from './formasi';

const d: Dataset = {
  diambil: '2026-01-01',
  event: ['E'], pengadaan: ['CPNS', 'PPPK Guru'], jenis: ['UMUM', 'PENYANDANG DISABILITAS'],
  instansi: ['A', 'B'], jabatan: ['ANALIS DATA', 'GURU KELAS'], lokasi: ['A | Yogyakarta', 'B | Aceh'],
  prodi: ['S-1 TEKNIK INFORMATIKA', 'S-1 SISTEM INFORMASI', 'D-III AKUNTANSI', 'S-2 ILMU HUKUM'],
  rows: [
    [0, 0, 0, 0, 0, 0, 5, 18, 35, 5000000, 8000000, [0, 1]],
    [0, 0, 0, 1, 1, 1, 2, 18, 40, 4000000, 6000000, [2]],
    [0, 1, 0, 1, 1, 1, 9, 20, 50, 3000000, 9000000, [3]],
    [0, 0, 1, 0, 0, 0, 1, 18, 35, 5000000, 8000000, [0]],
  ],
};

const A = { ...FILTER_AWAL, jenjang: '', pengadaan: '' };

describe('formasi', () => {
  it('jenjangProdi', () => {
    expect(jenjangProdi('S-1 GIZI')).toBe('S-1');
    expect(jenjangProdi('D-IV LOGISTIK')).toBe('D-IV');
    expect(jenjangProdi('SMK OTOMOTIF')).toBe('SMA');
    expect(jenjangProdi('PROFESI NERS')).toBe('PROFESI');
  });
  it('filter umur dan jenis', () => {
    expect(cari(d, { ...A, umur: '36' }).map((h) => h.idx)).toEqual([2, 1]);
    expect(cari(d, { ...A, jenis: '' }).length).toBe(4);
    expect(cari(d, A).length).toBe(3);
  });
  it('filter jenjang + jurusan', () => {
    expect(cari(d, { ...A, jenjang: 'S-1', jurusan: 'informatika' }).map((h) => h.idx)).toEqual([0]);
    expect(cari(d, { ...A, jurusan: 'informasi' }).map((h) => h.idx)).toEqual([0]);
    expect(cari(d, { ...A, jenjang: 'D-III' }).map((h) => h.idx)).toEqual([1]);
  });
  it('filter bidang (OR kata kunci)', () => {
    expect(cari(d, { ...A, bidang: 'it' }).map((h) => h.idx)).toEqual([0]);
    expect(cari(d, { ...A, bidang: 'hukum' }).map((h) => h.idx)).toEqual([2]);
    expect(cari(d, { ...A, bidang: 'keuangan' }).map((h) => h.idx)).toEqual([1]);
  });
  it('jabatan inti bidang', () => {
    expect(cari(d, { ...A, bidang: 'hukum', inti: true }).length).toBe(0);
    expect(cari(d, { ...A, bidang: 'it', inti: true }).map((h) => h.idx)).toEqual([0]);
    expect(cari(d, { ...A, bidang: 'it', inti: false }).map((h) => h.idx)).toEqual([0]);
  });
  it('filter pengadaan, lokasi, jabatan', () => {
    expect(cari(d, { ...A, pengadaan: 'PPPK' }).map((h) => h.idx)).toEqual([2]);
    expect(cari(d, { ...A, lokasi: 'aceh' }).length).toBe(2);
    expect(cari(d, { ...A, jabatan: 'analis' }).map((h) => h.idx)).toEqual([0]);
  });
});

import { infoLokasi } from './wilayah';
describe('cari lokasi', () => {
  const d: Dataset = {
    diambil: 'x', event: ['e'], pengadaan: ['CPNS'], jenis: ['UMUM'], instansi: ['K'], jabatan: ['Analis'], prodi: ['S-1 Informatika'],
    lokasi: ['K | UIN Alauddin Makassar | Fakultas', 'K | KPPG Kelas II Bandung 2 | Subbagian', 'K | Sekretariat Jenderal'],
    rows: [[0, 0, 0, 0, 0, 0, 1, 18, 35, 0, 0, [0]], [0, 0, 0, 0, 0, 1, 1, 18, 35, 0, 0, [0]], [0, 0, 0, 0, 0, 2, 1, 18, 35, 0, 0, [0]]],
  };
  const info = infoLokasi(d.lokasi);
  it('filter provinsi', () => { expect(cari(d, { ...FILTER_AWAL, provinsi: 'Jawa Barat' }, info).map((h) => h.idx)).toEqual([1]); });
  it('teks kota cocok lewat tebakan', () => { expect(cari(d, { ...FILTER_AWAL, lokasi: 'sulawesi selatan' }, info).map((h) => h.idx)).toEqual([0]); });
});
