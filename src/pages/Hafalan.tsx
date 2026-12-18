import { useMemo, useState } from 'react';
import { GRUP_KARTU, KARTU, type Kartu } from '../data/hafalan';
import { useStored } from '../lib/storage';

const KOTAK_MAKS = 4; // 0 = baru/lupa ... 4 = hafal
const SESI = 10;
type Box = Record<string, number>;

function pilihKartu(grup: string, box: Box): Kartu[] {
  const pool = KARTU.filter((k) => !grup || k.grup === grup);
  // Kotak rendah dulu (belum hafal), acak di dalam kotak yang sama.
  return pool
    .map((k) => ({ k, b: box[k.id] ?? 0, r: Math.random() }))
    .filter((x) => x.b < KOTAK_MAKS || Math.random() < 0.15)
    .sort((a, b) => a.b - b.b || a.r - b.r)
    .slice(0, SESI)
    .map((x) => x.k);
}

export function Hafalan() {
  const [box, setBox] = useStored<Box>('cpns-hafalan', {});
  const [grup, setGrup] = useState('');
  const [sesi, setSesi] = useState<Kartu[] | null>(null);
  const [i, setI] = useState(0);
  const [buka, setBuka] = useState(false);
  const [ingat, setIngat] = useState(0);

  const stat = useMemo(() => {
    const pool = KARTU.filter((k) => !grup || k.grup === grup);
    const hafal = pool.filter((k) => (box[k.id] ?? 0) >= KOTAK_MAKS).length;
    return { total: pool.length, hafal };
  }, [grup, box]);

  const mulai = () => { setSesi(pilihKartu(grup, box)); setI(0); setBuka(false); setIngat(0); };
  const jawab = (tahu: boolean) => {
    const k = sesi![i];
    setBox({ ...box, [k.id]: tahu ? Math.min(KOTAK_MAKS, (box[k.id] ?? 0) + 1) : 0 });
    if (tahu) setIngat((x) => x + 1);
    setBuka(false);
    setI(i + 1);
  };

  if (!sesi) {
    return (
      <section className="card stack">
        <h2>📇 Kartu hafalan</h2>
        <p className="muted">
          Untuk hal yang memang harus dihafal (nomor pasal, tanggal sejarah, nomor UU, rumus). Baca pertanyaan, coba ingat, lalu buka jawabannya.
          Kartu yang Anda ingat akan jarang muncul; yang lupa muncul lagi lebih sering. Tiap sesi {SESI} kartu.
        </p>
        <div className="chips">
          <button className={`chip ${grup === '' ? 'on' : ''}`} onClick={() => setGrup('')}>Semua</button>
          {GRUP_KARTU.map((g) => <button key={g} className={`chip ${grup === g ? 'on' : ''}`} onClick={() => setGrup(g)}>{g}</button>)}
        </div>
        <div className="bar big"><div style={{ width: `${(stat.hafal / stat.total) * 100}%` }} /></div>
        <p className="muted small">{stat.hafal} dari {stat.total} kartu sudah hafal</p>
        <div className="row">
          <button className="btn primary" onClick={mulai}>Mulai sesi</button>
          <button className="btn small" onClick={() => { if (confirm('Reset progres hafalan?')) setBox({}); }}>Reset</button>
        </div>
      </section>
    );
  }

  if (i >= sesi.length) {
    return (
      <section className="card stack center">
        <h2>Sesi selesai 🎉</h2>
        <div className="angka">{ingat}/{sesi.length}</div>
        <p className="muted">kartu diingat. Yang lupa akan muncul lagi di sesi berikutnya.</p>
        <div className="row"><button className="btn primary" onClick={mulai}>Sesi lagi</button><button className="btn" onClick={() => setSesi(null)}>Selesai</button></div>
      </section>
    );
  }

  const k = sesi[i];
  return (
    <div className="stack">
      <div className="row between"><span className="muted">Kartu {i + 1}/{sesi.length} · {k.grup}</span><button className="btn small" onClick={() => setSesi(null)}>Keluar</button></div>
      <div className="bar"><div style={{ width: `${(i / sesi.length) * 100}%` }} /></div>
      <section className="card kartu stack">
        <p className="pertanyaan">{k.depan}</p>
        {buka ? (
          <>
            <div className="pembahasan"><b>{k.belakang}</b>{k.ingat && <p>💡 {k.ingat}</p>}</div>
            <div className="row between">
              <button className="btn danger" onClick={() => jawab(false)}>Lupa</button>
              <button className="btn primary" onClick={() => jawab(true)}>Ingat</button>
            </div>
          </>
        ) : (
          <button className="btn primary" onClick={() => setBuka(true)}>Tampilkan jawaban</button>
        )}
      </section>
    </div>
  );
}
