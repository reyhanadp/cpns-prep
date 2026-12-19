import { useEffect, useRef, useState } from 'react';
import { semuaSoal } from '../data';
import { NAMA_LEVEL } from '../data/level';
import type { Kategori, Soal } from '../data/types';
import { SoalCard } from '../components/SoalCard';
import { bagusAdaptif, catatAdaptif, kemampuanSekarang, useKemampuan } from '../lib/adaptif';
import { catatHarian, catatJawaban, hariIni, useGame } from '../lib/game';
import { nilaiMaksSoal, nilaiSoal } from '../lib/scoring';
import { SESI_KEY, sesiKosong, susunSesi, type SesiHari } from '../lib/sesi';
import { PROGRES_KEY, progresKosong, useStored, type Progres } from '../lib/storage';
import { useShortcuts } from '../lib/useShortcuts';

const peta = new Map(semuaSoal.map((s) => [s.id, s]));
const KAT: Kategori[] = ['TWK', 'TIU', 'TKP'];

export function Harian() {
  const tgl = hariIni();
  const g = useGame();
  const kemampuan = useKemampuan();
  const [progres, setProgres] = useStored<Progres>(PROGRES_KEY, progresKosong());
  const [sesi, setSesi] = useStored<SesiHari>(SESI_KEY, sesiKosong());
  const [idx, setIdx] = useState(0);
  const lompat = useRef(false);

  // Sesi baru dibuat sekali per hari; kalau halaman dibuka lagi, lanjut dari jawaban yang tersimpan.
  const perluBaru = sesi.tanggal !== tgl || sesi.ids.some((id) => !peta.has(id));
  useEffect(() => {
    if (!perluBaru) return;
    const k = kemampuanSekarang();
    setSesi({
      tanggal: tgl,
      ids: susunSesi(k, progres),
      jawab: {},
      selesai: false,
      lvAwal: { TWK: k.TWK.lv, TIU: k.TIU.lv, TKP: k.TKP.lv },
    });
  }, [perluBaru]); // eslint-disable-line react-hooks/exhaustive-deps

  const soalList = sesi.ids.map((id) => peta.get(id)).filter((s): s is Soal => !!s);
  const jawab = sesi.jawab;
  // Lanjutkan dari soal pertama yang belum dijawab (sekali saat sesi siap).
  useEffect(() => {
    if (perluBaru || lompat.current || soalList.length === 0) return;
    lompat.current = true;
    const i = soalList.findIndex((s) => jawab[s.id] === undefined);
    if (i > 0) setIdx(i);
  }); // eslint-disable-line react-hooks/exhaustive-deps
  const dijawab = soalList.filter((s) => jawab[s.id] !== undefined).length;
  const sudahHariIni = g.harianSelesaiTanggal === tgl;

  const pilih = (s: Soal, i: number) => {
    if (jawab[s.id] !== undefined) return;
    setSesi((x) => ({ ...x, jawab: { ...x.jawab, [s.id]: i } }));
    const bagus = bagusAdaptif(s, i);
    const sempurna = s.kategori === 'TKP' ? s.skor![i] === 5 : i === s.jawaban;
    setProgres((p) => {
      const benar = { ...p.benar };
      const salah = { ...p.salah };
      if (sempurna) { benar[s.id] = true; delete salah[s.id]; } else { salah[s.id] = true; delete benar[s.id]; }
      return { benar, salah };
    });
    catatJawaban(bagus, bagus ? dijawab + 1 : 0);
    catatAdaptif(s, bagus);
  };

  const soal = soalList[idx];
  useShortcuts({
    pilih: (i) => { if (soal && !sesi.selesai) pilih(soal, i); },
    next: () => setIdx((x) => Math.min(soalList.length - 1, x + 1)),
    prev: () => setIdx((x) => Math.max(0, x - 1)),
  });

  if (perluBaru || soalList.length === 0) return <p className="muted">Menyiapkan sesi hari ini…</p>;

  if (sesi.selesai) {
    const skor = soalList.reduce((a, s) => a + nilaiSoal(s, jawab[s.id]), 0);
    const maks = soalList.reduce((a, s) => a + nilaiMaksSoal(s), 0);
    return (
      <section className="card stack center">
        <h2>🎯 Sesi hari ini selesai!</h2>
        <div className="angka">{skor}/{maks}</div>
        <div className="stack" style={{ gap: '.4rem' }}>
          {KAT.map((k) => {
            const lama = sesi.lvAwal[k];
            const baru = kemampuan[k].lv;
            return (
              <div key={k} className="row" style={{ justifyContent: 'center' }}>
                <span className={`badge ${k}`}>{k}</span>
                <span>{NAMA_LEVEL[baru]}</span>
                {baru > lama && <span className="lvnaik">▲ naik</span>}
                {baru < lama && <span className="lvturun">▼ turun</span>}
              </div>
            );
          })}
        </div>
        <p className="muted">Soal yang salah akan muncul lagi di sesi berikutnya. Kembali besok untuk soal baru dan jaga streak-mu.</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <a className="btn primary" href="#/bareng">👫 Lihat skor bareng</a>
          <a className="btn" href="#/latihan?cepat=1">Latihan 10 soal lagi</a>
          <a className="btn" href="#/">Ke beranda</a>
        </div>
      </section>
    );
  }

  return (
    <div className="stack">
      <div className="row between">
        <span className="muted">🎯 Sesi hari ini · soal {idx + 1}/{soalList.length}{sudahHariIni ? ' · bonus XP sudah diambil' : ' · bonus +50 XP'}</span>
        <span className={`badge lv lv${kemampuan[soal.kategori].lv}`} title={`Level kemampuan ${soal.kategori} saat ini`}>{soal.kategori}: {NAMA_LEVEL[kemampuan[soal.kategori].lv]}</span>
      </div>
      <div className="bar"><div style={{ width: `${(dijawab / soalList.length) * 100}%` }} /></div>
      <SoalCard key={soal.id} soal={soal} nomor={idx + 1} dipilih={jawab[soal.id]} onPilih={(i) => pilih(soal, i)} reveal={jawab[soal.id] !== undefined} />
      <div className="row between">
        <button className="btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>← Sebelumnya</button>
        {idx < soalList.length - 1 ? (
          <button className="btn primary" onClick={() => setIdx(idx + 1)}>Berikutnya →</button>
        ) : (
          <button className="btn primary" disabled={dijawab < soalList.length} onClick={() => { catatHarian(); setSesi((x) => ({ ...x, selesai: true })); }}>Selesai</button>
        )}
      </div>
    </div>
  );
}
