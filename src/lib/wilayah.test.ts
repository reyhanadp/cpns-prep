import { describe, expect, it } from 'vitest';
import { tebakWilayah } from './wilayah';

describe('tebakWilayah', () => {
  it.each([
    ['Badan Gizi Nasional | KPPG Kelas II Bandung 2 | Subbagian', 'Jawa Barat'],
    ['Kementerian Agama | UIN Alauddin Makassar | Fakultas', 'Sulawesi Selatan'],
    ['Kementerian Kesehatan | RSUP Dr. Mohammad Hoesin Palembang', 'Sumatera Selatan'],
    ['3776 | Politeknik Negeri Semarang | Unit', 'Jawa Tengah'],
    ['2154 | Universitas Pendidikan Indonesia | Fakultas', 'Jawa Barat'],
    ['Kementerian Pertanian | BALAI BESAR SULAWESI SELATAN', 'Sulawesi Selatan'],
    ['KPPG Kelas II Jakarta Timur', 'DKI Jakarta'],
    ['KPPG Kelas II Banda Aceh', 'Aceh'],
    ['Balai Kepulauan Riau', 'Kepulauan Riau'],
    ['Kota Bandung', 'Jawa Barat'],
  ])('%s', (teks, prov) => { expect(tebakWilayah(teks)?.prov).toBe(prov); });
  it('tanpa tempat → null', () => {
    expect(tebakWilayah('Kementerian Kesehatan | Direktorat Jenderal Kesehatan Primer dan Komunitas | Sekretariat')).toBeNull();
  });
  it('tidak cocok di tengah kata (balai bukan bali)', () => { expect(tebakWilayah('Balai Pembalian Nasional')).toBeNull(); });
});

describe('provinsi baru dan kabupaten', () => {
  it.each([
    ['PUSKESMAS X KAB. TOLIKARA', 'Papua Pegunungan'],
    ['KPPG Kelas II Sorong', 'Papua Barat Daya'],
    ['PUSKESMAS Y KAB. KAUR', 'Bengkulu'],
    ['Universitas Musamus Merauke', 'Papua Selatan'],
    ['PUSKESMAS Z KAB. TAPANULI SELATAN', 'Sumatera Utara'],
  ])('%s', (teks, prov) => { expect(tebakWilayah(teks)?.prov).toBe(prov); });
});

describe('unit khusus', () => {
  it.each([
    ['Kementerian Kehutanan | Direktorat Jenderal Planologi Kehutanan | Balai Pemantapan Kawasan Hutan Wilayah V', 'Kalimantan Selatan'],
    ['Kementerian Kehutanan | Direktorat Jenderal Planologi Kehutanan | Balai Pemantapan Kawasan Hutan Wilayah XXI', 'Kalimantan Tengah'],
    ['Kementerian Kehutanan | Direktorat Jenderal Pengelolaan Hutan Lestari | Balai Pengelolaan Hutan Lestari Wilayah I', 'Aceh'],
    ['Kementerian Kehutanan | Direktorat Jenderal Pengelolaan Hutan Lestari | Balai Pengelolaan Hutan Lestari Wilayah III', 'Riau'],
    ['Kementerian Kesehatan | Direktorat Jenderal Kesehatan Lanjutan | Rumah Sakit Jiwa Dr. Radjiman Wediodiningrat Lawang', 'Jawa Timur'],
  ])('%s', (teks, prov) => { expect(tebakWilayah(teks)?.prov).toBe(prov); });
  it('nomor wilayah lain tidak ikut', () => {
    expect(tebakWilayah('Balai Pengelolaan Hutan Lestari Wilayah II')).toBeNull();
    expect(tebakWilayah('Balai Pemantapan Kawasan Hutan Wilayah VI')).toBeNull();
    expect(tebakWilayah('Balai Pemantapan Kawasan Hutan Wilayah XIV')).toBeNull();
  });
});
