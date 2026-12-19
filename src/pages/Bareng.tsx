import { useState } from 'react';
import { hariIni } from '../lib/game';
import { MINIMAL_HARI, awalMinggu, ringkasRentang, simpanNama, streakBersama, tambahHari, useBareng, type DataBareng } from '../lib/bareng';

function hitung(d: DataBareng, hari: string) {
  const senin = awalMinggu(hari);
  const ini = ringkasRentang(d.rows, senin, tambahHari(senin, 6));
  const lalu = ringkasRentang(d.rows, tambahHari(senin, -7), tambahHari(senin, -1));
  const hariIniR = ringkasRentang(d.rows, hari, hari);
  const sk = streakBersama(d.rows, hari);
  const ids = [...new Set([...Object.keys(d.nama), ...d.rows.map((r) => r.user_id)])];
  const urut = ids
    .map((id) => ({ id, nama: d.nama[id] ?? 'Pelajar', xp: ini[id]?.xp ?? 0, soal: ini[id]?.soal ?? 0, hariIni: hariIniR[id]?.soal ?? 0, lalu: lalu[id]?.xp ?? 0 }))
    .sort((a, b) => b.xp - a.xp);
  return { urut, sk };
}

/** Kartu ringkas di beranda. */
export function RingkasBareng() {
  const hari = hariIni();
  const { data, galat } = useBareng(hari);
  if (galat || !data) return null;
  const { urut, sk } = hitung(data, hari);
  if (urut.length < 2) {
    return (
      <a href="#/bareng" className="card mode"><h3>👫 Belajar bareng</h3><p className="muted small">Ajak pasangan daftar dengan alamat web yang sama untuk saling lihat skor dan streak.</p></a>
    );
  }
  return (
    <a href="#/bareng" className="card mode">
      <h3>👫 Streak bersama: {sk.streak} hari {sk.hariIniLengkap ? '✅' : ''}</h3>
      <p className="muted small">{urut.map((u) => `${u.nama} ${u.hariIni} soal hari ini`).join(' · ')}</p>
    </a>
  );
}

export function Bareng() {
  const hari = hariIni();
  const { data, galat, muat } = useBareng(hari);
  const [nama, setNama] = useState('');
  const [status, setStatus] = useState('');

  if (galat) return <section className="card stack"><p>Tidak bisa memuat data bareng.</p><button className="btn" onClick={() => void muat()}>Coba lagi</button></section>;
  if (!data) return <p className="muted">Memuat…</p>;
  const { urut, sk } = hitung(data, hari);
  const maks = Math.max(1, ...urut.map((u) => u.xp));
  const lalu = [...urut].sort((a, b) => b.lalu - a.lalu)[0];
  const sayaNama = data.nama[data.saya] ?? '';

  return (
    <div className="stack">
      <section className="card stack center">
        <h2>🔥 Streak bersama</h2>
        {sk.pasangan < 2 ? (
          <p className="muted">Menunggu pasangan. Minta dia daftar di alamat web yang sama.</p>
        ) : (
          <>
            <div className="angka">{sk.streak} hari</div>
            <p className="muted">
              {sk.hariIniLengkap ? 'Hari ini sudah lengkap, kalian berdua.' : `Hari ini belum lengkap: masing-masing perlu ${MINIMAL_HARI} soal.`}
            </p>
          </>
        )}
      </section>

      <section className="card stack">
        <h3>Minggu ini (Senin–Minggu)</h3>
        {urut.map((u, i) => (
          <div key={u.id} className="stack" style={{ gap: '.3rem' }}>
            <div className="row between">
              <span><b>{i === 0 && u.xp > 0 ? '👑 ' : ''}{u.nama}{u.id === data.saya ? ' (Anda)' : ''}</b></span>
              <span className="muted small">{u.xp} XP · {u.soal} soal · hari ini {u.hariIni}</span>
            </div>
            <div className="bar big"><div style={{ width: `${(u.xp / maks) * 100}%` }} /></div>
          </div>
        ))}
        {lalu && lalu.lalu > 0 && urut.length > 1 && <p className="muted small">Juara minggu lalu: {lalu.nama} ({lalu.lalu} XP).</p>}
      </section>

      <section className="card stack">
        <h3>Nama panggilan</h3>
        <form className="row" onSubmit={async (e) => { e.preventDefault(); if (!nama.trim()) return; setStatus((await simpanNama(nama)) ? 'Tersimpan.' : 'Gagal menyimpan.'); void muat(); }}>
          <input value={nama} onChange={(e) => setNama(e.target.value)} placeholder={sayaNama || 'Nama'} maxLength={30} aria-label="Nama panggilan" />
          <button className="btn" type="submit">Simpan</button>
          <button className="btn ghost" type="button" onClick={() => void muat()}>↻ Segarkan</button>
          {status && <span className="muted small">{status}</span>}
        </form>
        <p className="muted small">Yang terlihat oleh pasangan hanya nama panggilan, jumlah soal, dan XP per hari. Jawaban dan progres tetap pribadi.</p>
      </section>
    </div>
  );
}
