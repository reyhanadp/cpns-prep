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
