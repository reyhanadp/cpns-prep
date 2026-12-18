import { useEffect, useRef, useState } from 'react';
import { semuaSoal } from '../data';
import type { Soal } from '../data/types';
import { SoalCard } from '../components/SoalCard';
import { catatJawaban, catatSurvival, useGame } from '../lib/game';
import { nilaiSoal } from '../lib/scoring';
import { shuffle } from '../lib/shuffle';
import { useShortcuts } from '../lib/useShortcuts';

const NYAWA = 3;
const DETIK = 30;
type Fase = 'siap' | 'main' | 'reveal' | 'over';

export function Survival() {
  const g = useGame();
  const [fase, setFase] = useState<Fase>('siap');
  const [daftar, setDaftar] = useState<Soal[]>([]);
  const [idx, setIdx] = useState(0);
  const [hati, setHati] = useState(NYAWA);
  const [skor, setSkor] = useState(0);
  const [combo, setCombo] = useState(0);
  const [dipilih, setDipilih] = useState<number | undefined>();
  const [sisa, setSisa] = useState(DETIK);
  const [hasilBenar, setHasilBenar] = useState<boolean | null>(null);
  const rekorLama = useRef(0);

  const mulai = () => {
    rekorLama.current = g.bestSurvival;
    setDaftar(shuffle(semuaSoal));
    setIdx(0); setHati(NYAWA); setSkor(0); setCombo(0); setDipilih(undefined); setSisa(DETIK); setHasilBenar(null);
    setFase('main');
  };

  const jawabSoal = (i: number | undefined) => {
    const s = daftar[idx];
    const bagus = i !== undefined && nilaiSoal(s, i) >= (s.kategori === 'TKP' ? 4 : 5);
    const c = bagus ? combo + 1 : 0;
    setDipilih(i);
    setCombo(c);
    setHasilBenar(bagus);
    if (bagus) setSkor((x) => x + 1);
    else setHati((h) => h - 1);
    catatJawaban(bagus, c);
    setFase('reveal');
  };

  useEffect(() => {
    if (fase !== 'main') return;
    if (sisa <= 0) { jawabSoal(undefined); return; }
    const t = setTimeout(() => setSisa((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [fase, sisa]); // eslint-disable-line react-hooks/exhaustive-deps

  const lanjut = () => {
    if (hati <= 0 || idx + 1 >= daftar.length) {
      catatSurvival(skor);
      setFase('over');
      return;
    }
    setIdx(idx + 1); setDipilih(undefined); setSisa(DETIK); setHasilBenar(null); setFase('main');
  };

  useShortcuts({
    pilih: (i) => { if (fase === 'main') jawabSoal(i); },
    next: () => { if (fase === 'reveal') lanjut(); },
  });

  if (fase === 'siap') {
    return (
      <section className="card stack">
        <h2>❤️ Mode Survival</h2>
        <ul>
          <li>Punya {NYAWA} nyawa. Jawaban salah atau waktu habis ({DETIK} detik) = kehilangan 1 nyawa.</li>
          <li>Soal acak dari semua jenis. Bertahan selama mungkin dan bangun combo.</li>
          <li>TKP dianggap benar bila dapat poin 4 atau 5.</li>
        </ul>
        <p className="muted">Rekor kamu: <b>{g.bestSurvival}</b></p>
        <button className="btn primary" onClick={mulai}>Mulai</button>
      </section>
    );
  }

  if (fase === 'over') {
    const rekor = skor > rekorLama.current;
    return (
      <section className="card stack center">
        <h2>{rekor ? '🏆 Rekor baru!' : 'Game over'}</h2>
        <div className="angka">{skor}</div>
        <p className="muted">soal benar · rekor {Math.max(skor, rekorLama.current)}</p>
        <div className="row"><button className="btn primary" onClick={mulai}>Main lagi</button><a className="btn" href="#/">Beranda</a></div>
      </section>
    );
  }

  const soal = daftar[idx];
  return (
    <div className="stack">
      <div className="row between sticky">
        <span className="hati">{Array.from({ length: NYAWA }, (_, i) => (i < hati ? '❤️' : '🖤')).join(' ')}</span>
        <span className={`timer ${sisa <= 10 ? 'warn' : ''}`}>⏱ {sisa}s</span>
        <span>Skor <b>{skor}</b></span>
        {combo >= 2 && <span className="combo">🔥 x{combo}</span>}
      </div>
      <div className="bar"><div style={{ width: `${(sisa / DETIK) * 100}%`, background: sisa <= 10 ? 'var(--red)' : undefined }} /></div>
      <div className={fase === 'reveal' ? (hasilBenar ? 'pop' : 'shake') : ''}>
        <SoalCard key={soal.id} soal={soal} nomor={idx + 1} dipilih={dipilih} onPilih={fase === 'main' ? (i) => jawabSoal(i) : undefined} reveal={fase === 'reveal'} />
      </div>
      {fase === 'reveal' && (
        <div className="row between">
          <b className={hasilBenar ? 'ok-text' : 'gagal-text'}>{hasilBenar ? '✓ Benar!' : dipilih === undefined ? '⏰ Waktu habis' : '✗ Salah'}</b>
          <button className="btn primary" onClick={lanjut}>{hati <= 0 ? 'Lihat hasil' : 'Lanjut →'}</button>
        </div>
      )}
    </div>
  );
}
