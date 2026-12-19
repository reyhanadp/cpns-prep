import { useEffect, useMemo, useState } from 'react';
import { KATEGORI, daftarSubtes, semuaSoal } from '../data';
import { NAMA_LEVEL, SEMUA_LEVEL, levelSoal, type Level } from '../data/level';
import type { Kategori, Soal } from '../data/types';
import { SoalCard } from '../components/SoalCard';
import { nilaiMaksSoal, nilaiSoal } from '../lib/scoring';
import { shuffle } from '../lib/shuffle';
import { catatJawaban, catatSesiSempurna } from '../lib/game';
import { bagusAdaptif, catatAdaptif } from '../lib/adaptif';
import { useShortcuts } from '../lib/useShortcuts';
import { PROGRES_KEY, progresKosong, useStored, type Progres } from '../lib/storage';

const JUMLAH = [10, 20, 30, 50, 0]; // 0 = semua

export function Latihan({ kategoriAwal, langsung, ulangSalah }: { kategoriAwal?: Kategori; langsung?: boolean; ulangSalah?: boolean }) {
  const [progres, setProgres] = useStored<Progres>(PROGRES_KEY, progresKosong());
  const [kat, setKat] = useState<Kategori | 'SEMUA'>(kategoriAwal ?? 'SEMUA');
  const [subtes, setSubtes] = useState<string>('SEMUA');
  const [level, setLevel] = useState<Level | 0>(0); // 0 = semua level
  const [jumlah, setJumlah] = useState(20);
  const [acak, setAcak] = useState(true);
  const [hanyaSalah, setHanyaSalah] = useState(false);
  const [sesi, setSesi] = useState<Soal[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [jawab, setJawab] = useState<Record<string, number>>({});
  const [combo, setCombo] = useState(0);
  const [xpTerakhir, setXpTerakhir] = useState<number | null>(null);

  const daftarSub = useMemo(() => (kat === 'SEMUA' ? [] : daftarSubtes(kat)), [kat]);
  const kandidat = useMemo(
    () =>
      semuaSoal.filter(
        (s) => (kat === 'SEMUA' || s.kategori === kat) && (subtes === 'SEMUA' || s.subtes === subtes) && (level === 0 || levelSoal[s.id] === level) && (!hanyaSalah || progres.salah[s.id]),
      ),
    [kat, subtes, level, hanyaSalah, progres.salah],
  );

  const mulai = (n = jumlah) => {
    let list = acak ? shuffle(kandidat) : kandidat;
    if (n > 0) list = list.slice(0, n);
    setSesi(list);
    setIdx(0);
    setJawab({});
    setCombo(0);
    setXpTerakhir(null);
  };

  useEffect(() => {
    if (ulangSalah) {
      const list = shuffle(semuaSoal.filter((s) => progres.salah[s.id]));
      if (list.length) { setSesi(list); setIdx(0); setJawab({}); setCombo(0); setXpTerakhir(null); }
      else setHanyaSalah(true);
    } else if (langsung) mulai(10);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pilih = (s: Soal, i: number) => {
    if (jawab[s.id] !== undefined) return;
    setJawab((j) => ({ ...j, [s.id]: i }));
    const bagus = s.kategori === 'TKP' ? s.skor![i] === 5 : i === s.jawaban;
    const c = bagus ? combo + 1 : 0;
    setCombo(c);
    setXpTerakhir(catatJawaban(bagus, c));
    catatAdaptif(s, bagusAdaptif(s, i));
    setProgres((p) => {
      const benar = { ...p.benar };
      const salah = { ...p.salah };
      if (bagus) { benar[s.id] = true; delete salah[s.id]; } else { salah[s.id] = true; delete benar[s.id]; }
      return { benar, salah };
    });
  };

  useShortcuts({
    pilih: (i) => { if (sesi) pilih(sesi[idx], i); },
    next: () => { if (sesi) setIdx((x) => Math.min(sesi.length - 1, x + 1)); },
    prev: () => setIdx((x) => Math.max(0, x - 1)),
  });

  if (!sesi) {
    return (
      <div className="stack">
        <section className="card stack">
          <h2>Latihan cepat</h2>
          <p className="muted">Tidak mau memilih-milih? Langsung kerjakan 10 soal acak dari semua jenis.</p>
          <button className="btn primary big" style={{ alignSelf: 'flex-start' }} onClick={() => { setKat('SEMUA'); setSubtes('SEMUA'); setHanyaSalah(false); setSesi(shuffle(semuaSoal).slice(0, 10)); setIdx(0); setJawab({}); setCombo(0); setXpTerakhir(null); }}>▶ Mulai 10 soal acak</button>
        </section>
        <section className="card stack">
          <h2>Atau atur sendiri</h2>
          <label>Jenis
            <div className="chips">
              {(['SEMUA', ...KATEGORI] as const).map((k) => (
                <button key={k} type="button" className={`chip ${kat === k ? 'on' : ''}`} onClick={() => { setKat(k); setSubtes('SEMUA'); }}>
                  {k === 'SEMUA' ? 'Semua' : k}
                </button>
              ))}
            </div>
          </label>
          {kat !== 'SEMUA' && (
            <label>Subtes
              <div className="chips">
                <button type="button" className={`chip ${subtes === 'SEMUA' ? 'on' : ''}`} onClick={() => setSubtes('SEMUA')}>Semua</button>
                {daftarSub.map((s) => (
                  <button key={s.nama} type="button" className={`chip ${subtes === s.nama ? 'on' : ''}`} onClick={() => setSubtes(s.nama)}>
                    {s.nama} ({s.jumlah})
                  </button>
                ))}
              </div>
            </label>
          )}
          <label>Jumlah soal
            <div className="chips">
              {JUMLAH.map((n) => (
                <button key={n} type="button" className={`chip ${jumlah === n ? 'on' : ''}`} onClick={() => setJumlah(n)}>
                  {n === 0 ? 'Semua' : n}
                </button>
              ))}
            </div>
          </label>
          <label className="check"><input type="checkbox" checked={acak} onChange={(e) => setAcak(e.target.checked)} /> Acak urutan soal</label>
          <label className="check">
            <input type="checkbox" checked={hanyaSalah} onChange={(e) => setHanyaSalah(e.target.checked)} /> Ulang hanya soal yang pernah salah ({Object.keys(progres.salah).length})
          </label>
          <p className="muted small">{kandidat.length} soal tersedia dengan pilihan ini.</p>
          <div className="row">
            <button className="btn primary" disabled={kandidat.length === 0} onClick={() => mulai()}>Mulai latihan</button>
            {Object.keys(progres.salah).length + Object.keys(progres.benar).length > 0 && (
              <button className="btn" type="button" onClick={() => { if (confirm('Hapus semua progres latihan?')) setProgres(progresKosong()); }}>Reset progres</button>
            )}
          </div>
        </section>
      </div>
    );
  }

  const soal = sesi[idx];
  const selesai = sesi.every((s) => jawab[s.id] !== undefined);
  const dijawab = sesi.filter((s) => jawab[s.id] !== undefined).length;
  const skor = sesi.reduce((a, s) => a + nilaiSoal(s, jawab[s.id]), 0);
  const maks = sesi.reduce((a, s) => a + nilaiMaksSoal(s), 0);

  return (
    <div className="stack">
      <div className="row between">
        <span className="muted">Soal {idx + 1} / {sesi.length} · terjawab {dijawab} · skor {skor}/{maks}</span>
        {combo >= 2 && <span className="combo">🔥 x{combo}</span>}
        {xpTerakhir !== null && <span className="xp-pop" key={dijawab}>+{xpTerakhir} XP</span>}
        <button className="btn" onClick={() => setSesi(null)}>Akhiri sesi</button>
      </div>
      <div className="bar"><div style={{ width: `${(dijawab / sesi.length) * 100}%` }} /></div>
      <SoalCard key={soal.id} soal={soal} nomor={idx + 1} dipilih={jawab[soal.id]} onPilih={(i) => pilih(soal, i)} reveal={jawab[soal.id] !== undefined} />
      <p className="hint">Pintasan: <kbd>A</kbd>–<kbd>E</kbd> atau <kbd>1</kbd>–<kbd>5</kbd> pilih jawaban · <kbd>←</kbd> <kbd>→</kbd> pindah soal</p>
      <div className="row between">
        <button className="btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>← Sebelumnya</button>
        {idx < sesi.length - 1 ? (
          <button className="btn primary" onClick={() => setIdx(idx + 1)}>Berikutnya →</button>
        ) : (
          <button className="btn primary" disabled={!selesai} onClick={() => { if (sesi.length >= 10 && sesi.every((s) => nilaiSoal(s, jawab[s.id]) === nilaiMaksSoal(s))) catatSesiSempurna(); setSesi(null); }}>Selesai ({skor}/{maks})</button>
        )}
      </div>
    </div>
  );
}
