export type Kategori = 'TWK' | 'TIU' | 'TKP';

export type Soal = {
  id: string;
  kategori: Kategori;
  subtes: string;
  pertanyaan: string;
  opsi: string[]; // 5 opsi (A-E)
  jawaban?: number; // TWK/TIU: index opsi benar
  skor?: number[]; // TKP: skor 1-5 per opsi
  pembahasan: string;
  gambar?: string; // SVG inline (TIU figural)
};

// Bentuk ringkas untuk menulis data: [pertanyaan, opsi, jawaban(index), pembahasan]
export type RawPG = [string, [string, string, string, string, string], number, string];
// TKP: [pertanyaan, opsi, skor per opsi, pembahasan]
export type RawTKP = [string, [string, string, string, string, string], [number, number, number, number, number], string];

export function buatPG(kategori: Kategori, subtes: string, prefix: string, rows: RawPG[]): Soal[] {
  return rows.map(([pertanyaan, opsi, jawaban, pembahasan], i) => ({
    id: `${prefix}-${String(i + 1).padStart(3, '0')}`,
    kategori,
    subtes,
    pertanyaan,
    opsi,
    jawaban,
    pembahasan,
  }));
}

export function buatTKP(subtes: string, prefix: string, rows: RawTKP[]): Soal[] {
  return rows.map(([pertanyaan, opsi, skor, pembahasan], i) => ({
    id: `${prefix}-${String(i + 1).padStart(3, '0')}`,
    kategori: 'TKP' as const,
    subtes,
    pertanyaan,
    opsi,
    skor,
    pembahasan,
  }));
}

// TKP ringkas: opsi ditulis urut dari skor 5 → 1, lalu diacak deterministik berdasarkan indeks.
export type RawTKPUrut = [string, [string, string, string, string, string], string];
const PERM = [[2, 0, 4, 1, 3], [4, 2, 0, 3, 1], [1, 3, 2, 4, 0], [3, 1, 4, 0, 2], [0, 4, 1, 2, 3]];
export function buatTKPUrut(subtes: string, prefix: string, rows: RawTKPUrut[]): Soal[] {
  return rows.map(([pertanyaan, urut, pembahasan], i) => {
    const perm = PERM[i % PERM.length]; // perm[k] = indeks urut yang tampil di posisi k
    const opsi = perm.map((u) => urut[u]);
    const skor = perm.map((u) => 5 - u);
    return { id: `${prefix}-${String(i + 1).padStart(3, '0')}`, kategori: 'TKP' as const, subtes, pertanyaan, opsi, skor, pembahasan };
  });
}
