import { KATEGORI, NAMA_KATEGORI, daftarSubtes, semuaSoal, soalPerKategori } from '../data';
import { PASSING_GRADE, JUMLAH_SIMULASI, NILAI_MAKS } from '../lib/scoring';
import { BADGES, TARGET_HARIAN, hariIni, levelDari, resetGame, useGame, xpUntukLevel } from '../lib/game';
import { PROGRES_KEY, progresKosong, useStored, type Progres } from '../lib/storage';

export function Home() {
  const [progres] = useStored<Progres>(PROGRES_KEY, progresKosong());
  const g = useGame();
  const lv = levelDari(g.xp);
  const pct = Math.min(100, ((g.xp - xpUntukLevel(lv)) / (xpUntukLevel(lv + 1) - xpUntukLevel(lv))) * 100);
  const hariJumlah = g.harianTanggal === hariIni() ? g.harianJumlah : 0;
  const dijawab = Object.keys(progres.benar).length + Object.keys(progres.salah).length;
  return (
    <div className="stack">
      <section className="hero card">
        <h1>Latihan SKD CPNS</h1>
        <p className="muted">
          {semuaSoal.length} soal dengan pembahasan · TWK, TIU, TKP · simulasi 110 soal / 100 menit sesuai format SKD.
        </p>
        <div className="row">
          <a className="btn primary" href="#/simulasi">Mulai simulasi SKD</a>
          <a className="btn" href="#/latihan">Latihan per jenis soal</a>
        </div>
        <p className="muted small">
          Progres: {dijawab} soal pernah dikerjakan · {Object.keys(progres.salah).length} soal perlu diulang
        </p>
      </section>
      <section className="card stack">
        <div className="row between">
          <h3>Level {lv} · {g.xp} XP</h3>
          <span>🔥 Streak {g.streak} hari</span>
        </div>
        <div className="bar big"><div style={{ width: `${pct}%` }} /></div>
        <div className="row between small muted">
          <span>Target harian: {Math.min(hariJumlah, TARGET_HARIAN)}/{TARGET_HARIAN} soal</span>
          <span>Combo terbaik {g.bestCombo} · Survival terbaik {g.bestSurvival} · Akurasi {g.totalJawab ? Math.round((g.totalBenar / g.totalJawab) * 100) : 0}%</span>
        </div>
        <div className="row">
          <a className="btn primary" href="#/harian">🎯 Tantangan harian{g.harianSelesaiTanggal === hariIni() ? ' ✓' : ''}</a>
          <a className="btn" href="#/survival">❤️ Mode Survival</a>
        </div>
        <div className="badges">
          {BADGES.map((b) => (
            <div key={b.id} className={`badge-item ${g.badges[b.id] ? 'got' : ''}`} title={`${b.nama}: ${b.deskripsi}`}>
              <span className="ikon">{b.ikon}</span>
              <span className="small">{b.nama}</span>
            </div>
          ))}
        </div>
        <button className="btn small" style={{ alignSelf: 'flex-start' }} onClick={() => { if (confirm('Reset XP, streak, dan lencana?')) resetGame(); }}>Reset game</button>
      </section>
      <div className="grid3">
        {KATEGORI.map((k) => (
          <section key={k} className="card">
            <span className={`badge ${k}`}>{k}</span>
            <h3>{NAMA_KATEGORI[k]}</h3>
            <p className="muted small">
              {soalPerKategori(k).length} soal · simulasi {JUMLAH_SIMULASI[k]} soal · nilai maks {NILAI_MAKS[k]} · passing grade {PASSING_GRADE[k]}
            </p>
            <ul className="subtes">
              {daftarSubtes(k).map((s) => (
                <li key={s.nama}>
                  <span>{s.nama}</span>
                  <span className="muted">{s.jumlah}</span>
                </li>
              ))}
            </ul>
            <a className="btn" href={`#/latihan?k=${k}`}>Latihan {k}</a>
          </section>
        ))}
      </div>
      <section className="card small muted">
        Format mengikuti SKD CPNS terbaru: TWK 30 soal, TIU 35 soal, TKP 45 soal. Benar = 5 poin (TWK/TIU), TKP 1–5 poin per opsi. Ambang batas
        (formasi umum): TWK 65, TIU 80, TKP 166 — masing-masing harus terpenuhi. Cek pengumuman resmi BKN/KemenPANRB untuk angka terkini.
        Soal di sini adalah soal latihan buatan sendiri, bukan soal asli ujian.
      </section>
    </div>
  );
}
