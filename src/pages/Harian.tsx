import { useMemo, useState } from 'react';
import { soalPerKategori } from '../data';
import type { Soal } from '../data/types';
import { SoalCard } from '../components/SoalCard';
import { catatHarian, catatJawaban, hariIni, useGame } from '../lib/game';
import { nilaiMaksSoal, nilaiSoal } from '../lib/scoring';
import { seededShuffle } from '../lib/shuffle';
import { useShortcuts } from '../lib/useShortcuts';

const KOMPOSISI = { TWK: 3, TIU: 3, TKP: 4 } as const;

export function Harian() {
  const tgl = hariIni();
  const g = useGame();
  const soalList = useMemo<Soal[]>(
    () => (['TWK', 'TIU', 'TKP'] as const).flatMap((k) => seededShuffle(soalPerKategori(k), `${tgl}-${k}`).slice(0, KOMPOSISI[k])),
    [tgl],
  );
  const [idx, setIdx] = useState(0);
  const [jawab, setJawab] = useState<Record<string, number>>({});
  const [combo, setCombo] = useState(0);
  const [selesai, setSelesai] = useState(false);
  const sudahHariIni = g.harianSelesaiTanggal === tgl;

  const pilih = (s: Soal, i: number) => {
    if (jawab[s.id] !== undefined) return;
    setJawab((j) => ({ ...j, [s.id]: i }));
    const bagus = nilaiSoal(s, i) >= (s.kategori === 'TKP' ? 4 : 5);
    const c = bagus ? combo + 1 : 0;
    setCombo(c);
    catatJawaban(bagus, c);
  };

  useShortcuts({
    pilih: (i) => { if (!selesai) pilih(soalList[idx], i); },
    next: () => setIdx((x) => Math.min(soalList.length - 1, x + 1)),
    prev: () => setIdx((x) => Math.max(0, x - 1)),
  });

  if (selesai) {
    const skor = soalList.reduce((a, s) => a + nilaiSoal(s, jawab[s.id]), 0);
    const maks = soalList.reduce((a, s) => a + nilaiMaksSoal(s), 0);
    return (
      <section className="card stack center">
        <h2>🎯 Tantangan hari ini selesai!</h2>
        <div className="angka">{skor}/{maks}</div>
        <p className="muted">Kembali besok untuk soal baru dan jaga streak-mu.</p>
        <a className="btn primary" href="#/">Ke beranda</a>
      </section>
    );
  }

  const soal = soalList[idx];
  const dijawab = soalList.filter((s) => jawab[s.id] !== undefined).length;
  return (
    <div className="stack">
      <div className="row between">
        <span className="muted">🎯 Tantangan harian {tgl} · soal {idx + 1}/{soalList.length}{sudahHariIni ? ' · bonus XP sudah diambil' : ' · bonus +50 XP'}</span>
        {combo >= 2 && <span className="combo">🔥 x{combo}</span>}
      </div>
      <div className="bar"><div style={{ width: `${(dijawab / soalList.length) * 100}%` }} /></div>
      <SoalCard key={soal.id} soal={soal} nomor={idx + 1} dipilih={jawab[soal.id]} onPilih={(i) => pilih(soal, i)} reveal={jawab[soal.id] !== undefined} />
      <div className="row between">
        <button className="btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>← Sebelumnya</button>
        {idx < soalList.length - 1 ? (
          <button className="btn primary" onClick={() => setIdx(idx + 1)}>Berikutnya →</button>
        ) : (
          <button className="btn primary" disabled={dijawab < soalList.length} onClick={() => { catatHarian(); setSelesai(true); }}>Selesai</button>
        )}
      </div>
    </div>
  );
}
