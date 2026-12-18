import { useEffect, useMemo, useRef, useState } from 'react';
import { soalPerKategori } from '../data';
import type { Soal } from '../data/types';
import { SoalCard } from '../components/SoalCard';
import { DURASI_SIMULASI_MENIT, JUMLAH_SIMULASI, NILAI_MAKS, PASSING_GRADE, hitungSkor } from '../lib/scoring';
import { shuffle } from '../lib/shuffle';
import { catatSimulasi } from '../lib/game';
import { useShortcuts } from '../lib/useShortcuts';
import { RIWAYAT_KEY, useStored, type Riwayat } from '../lib/storage';

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

function buatPaket(): Soal[] {
  return (['TWK', 'TIU', 'TKP'] as const).flatMap((k) => shuffle(soalPerKategori(k)).slice(0, JUMLAH_SIMULASI[k]));
}

export function Simulasi() {
  const [paket, setPaket] = useState<Soal[] | null>(null);
  if (!paket) {
    return (
      <section className="card stack">
        <h2>Simulasi SKD</h2>
        <ul>
          <li>110 soal: TWK 30, TIU 35, TKP 45 (soal diacak dari bank soal)</li>
          <li>Waktu {DURASI_SIMULASI_MENIT} menit, otomatis selesai saat waktu habis</li>
          <li>Jawaban bisa diubah sebelum selesai; tanda ragu-ragu tersedia</li>
          <li>Pembahasan baru tampil setelah selesai</li>
        </ul>
        <button className="btn primary" onClick={() => setPaket(buatPaket())}>Mulai simulasi</button>
      </section>
    );
  }
  return <Sesi paket={paket} onUlang={() => setPaket(null)} />;
}

function Sesi({ paket, onUlang }: { paket: Soal[]; onUlang: () => void }) {
  const [, setRiwayat] = useStored<Riwayat[]>(RIWAYAT_KEY, []);
  const [idx, setIdx] = useState(0);
  const [jawab, setJawab] = useState<Record<string, number | undefined>>({});
  const [ragu, setRagu] = useState<Record<string, boolean>>({});
  const [sisa, setSisa] = useState(DURASI_SIMULASI_MENIT * 60);
  const [selesai, setSelesai] = useState(false);
  const tersimpan = useRef(false);

  useEffect(() => {
    if (selesai) return;
    const t = setInterval(() => setSisa((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [selesai]);
  useEffect(() => {
    if (sisa <= 0 && !selesai) setSelesai(true);
  }, [sisa, selesai]);

  useShortcuts({
    pilih: (i) => { if (!selesai) setJawab((j) => ({ ...j, [paket[idx].id]: i })); },
    next: () => setIdx((x) => Math.min(paket.length - 1, x + 1)),
    prev: () => setIdx((x) => Math.max(0, x - 1)),
  });

  const hasil = useMemo(() => (selesai ? hitungSkor(paket, jawab) : null), [selesai, paket, jawab]);
  useEffect(() => {
    if (hasil && !tersimpan.current) {
      tersimpan.current = true;
      catatSimulasi(hasil.lulus);
      setRiwayat((r) => [{ tanggal: Date.now(), skor: hasil.skor, total: hasil.total, lulus: hasil.lulus }, ...r].slice(0, 50));
    }
  }, [hasil, setRiwayat]);

  if (selesai && hasil) {
    return (
      <div className="stack">
        <section className="card stack">
          <h2>{hasil.lulus ? '🎉 Lolos passing grade' : 'Belum lolos passing grade'}</h2>
          <div className="grid3">
            {(['TWK', 'TIU', 'TKP'] as const).map((k) => (
              <div key={k} className={`card nilai ${hasil.skor[k] >= PASSING_GRADE[k] ? 'ok' : 'gagal'}`}>
                <span className={`badge ${k}`}>{k}</span>
                <div className="angka">{hasil.skor[k]}</div>
                <div className="muted small">min {PASSING_GRADE[k]} · maks {NILAI_MAKS[k]}</div>
              </div>
            ))}
          </div>
          <p>Total: <b>{hasil.total}</b> / 550 · Waktu terpakai {fmt(DURASI_SIMULASI_MENIT * 60 - Math.max(sisa, 0))}</p>
          <p className="muted small">
            Pembanding: peserta CPNS 2024 jabatan Pranata Komputer yang lolos SKD (contoh Setneg, 24 peserta) bernilai sekitar 340–460, median ±393. Total Anda {hasil.total}{hasil.total >= 393 ? ' di atas median tersebut.' : hasil.total >= 311 ? ' di atas ambang minimum tetapi di bawah median.' : ' masih di bawah ambang minimum 311.'}
          </p>
          <button className="btn primary" onClick={onUlang}>Simulasi baru</button>
        </section>
        <h3>Review jawaban</h3>
        {paket.map((s, i) => <SoalCard key={s.id} soal={s} nomor={i + 1} dipilih={jawab[s.id]} reveal />)}
      </div>
    );
  }

  const soal = paket[idx];
  const terjawab = paket.filter((s) => jawab[s.id] !== undefined).length;
  const selesaikan = () => {
    const kosong = paket.length - terjawab;
    if (kosong === 0 || confirm(`Masih ${kosong} soal belum dijawab. Akhiri simulasi?`)) setSelesai(true);
  };

  return (
    <div className="sim">
      <div className="sim-main stack">
        <div className="row between sticky">
          <span className={`timer ${sisa < 300 ? 'warn' : ''}`}>⏱ {fmt(Math.max(sisa, 0))}</span>
          <span className="muted">Terjawab {terjawab}/{paket.length}</span>
          <button className="btn danger" onClick={selesaikan}>Selesai</button>
        </div>
        <SoalCard
          key={soal.id}
          soal={soal}
          nomor={idx + 1}
          dipilih={jawab[soal.id]}
          onPilih={(i) => setJawab((j) => ({ ...j, [soal.id]: i }))}
          reveal={false}
          ragu={ragu[soal.id]}
          onRagu={() => setRagu((r) => ({ ...r, [soal.id]: !r[soal.id] }))}
        />
        <div className="row between">
          <button className="btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>← Sebelumnya</button>
          <button className="btn primary" disabled={idx === paket.length - 1} onClick={() => setIdx(idx + 1)}>Berikutnya →</button>
        </div>
      </div>
      <aside className="card nav">
        <div className="navgrid">
          {paket.map((s, i) => (
            <button key={s.id} type="button" className={`num ${i === idx ? 'cur' : ''} ${jawab[s.id] !== undefined ? 'done' : ''} ${ragu[s.id] ? 'ragu' : ''}`} onClick={() => setIdx(i)}>
              {i + 1}
            </button>
          ))}
        </div>
        <p className="muted small">Hijau: terjawab · Kuning: ragu-ragu</p>
      </aside>
    </div>
  );
}
