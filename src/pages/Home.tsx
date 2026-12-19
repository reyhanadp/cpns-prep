import { KATEGORI, NAMA_KATEGORI, daftarSubtes, semuaSoal, soalPerKategori } from '../data';
import { KARTU } from '../data/hafalan';
import { ProgressRing } from '../components/ProgressRing';
import { BADGES, TARGET_HARIAN, hariIni, levelDari, resetGame, useGame } from '../lib/game';
import { PASSING_GRADE, JUMLAH_SIMULASI, NILAI_MAKS } from '../lib/scoring';
import { PROGRES_KEY, progresKosong, useStored, type Progres } from '../lib/storage';
import { NAMA_LEVEL } from '../data/level';
import { useKemampuan } from '../lib/adaptif';
import { RingkasBareng } from './Bareng';

const MODE = [
  ['#/latihan', '📝', 'Latihan soal', 'Pilih jenis soal, langsung lihat pembahasan.'],
  ['#/hafalan', '📇', 'Kartu hafalan', 'Pasal, tanggal, dan rumus dengan trik mengingat.'],
  ['#/harian', '🎯', 'Sesi hari ini', '10 soal pas level-mu + ulang yang pernah salah.'],
  ['#/bareng', '👫', 'Belajar bareng', 'Skor mingguan dan streak berdua.'],
  ['#/survival', '❤️', 'Mode Survival', '3 nyawa, 30 detik per soal. Seberapa jauh?'],
  ['#/simulasi', '⏱️', 'Simulasi SKD', '110 soal, 100 menit, seperti ujian asli.'],
  ['#/formasi', '🔎', 'Cari formasi', 'Filter formasi sesuai umur dan bidang Anda.'],
] as const;

export function Home() {
  const [progres] = useStored<Progres>(PROGRES_KEY, progresKosong());
  const g = useGame();
  const kemampuan = useKemampuan();
  const sudahSesi = g.harianSelesaiTanggal === hariIni();
  const hariJumlah = g.harianTanggal === hariIni() ? g.harianJumlah : 0;
  const dijawab = Object.keys(progres.benar).length + Object.keys(progres.salah).length;
  const jumlahSalah = Object.keys(progres.salah).length;
  const akurasi = g.totalJawab ? Math.round((g.totalBenar / g.totalJawab) * 100) : 0;
  const baru = g.totalJawab === 0;
  const dapat = BADGES.filter((b) => g.badges[b.id]).length;

  return (
    <>
      <section className="card hero">
        <div className="stack">
          <div>
            <h1>{baru ? 'Siap latihan SKD CPNS?' : hariJumlah >= TARGET_HARIAN ? 'Target hari ini tercapai! 🎉' : 'Yuk lanjut belajar'}</h1>
            <p className="muted">
              {baru ? `${semuaSoal.length} soal dengan pembahasan, kartu hafalan, dan simulasi. Mulai dari 10 soal saja.` : `Level ${levelDari(g.xp)} · streak ${g.streak} hari · akurasi ${akurasi}%`}
            </p>
          </div>
          <div className="row">
            <a className="btn primary big" href="#/harian">{sudahSesi ? '✓ Sesi hari ini selesai' : '▶ Mulai sesi hari ini'}</a>
            {sudahSesi && <a className="btn big" href="#/latihan?cepat=1">Latihan 10 soal lagi</a>}
            {jumlahSalah > 0 && <a className="btn big" href="#/latihan?salah=1">🔁 Ulang {jumlahSalah} soal salah</a>}
          </div>
        </div>
        <ProgressRing nilai={hariJumlah} maks={TARGET_HARIAN} label="soal hari ini" />
      </section>

      <section className="card stack">
        <h3>Level kemampuan</h3>
        <div className="row">
          {(['TWK', 'TIU', 'TKP'] as const).map((k) => (
            <span key={k} className={`badge lv lv${kemampuan[k].lv}`}>{k}: {NAMA_LEVEL[kemampuan[k].lv]}</span>
          ))}
        </div>
        <p className="muted small">Jawab benar ≥ 5 dari 6 soal selevel, tingkat naik sendiri. Terlalu sulit, turun otomatis.</p>
      </section>

      <RingkasBareng />

      <section className="stack">
        <h2>Pilih cara belajar</h2>
        <div className="grid3">
          {MODE.map(([href, ikon, judul, desk]) => (
            <a key={href} href={href} className="card mode">
              <span className="ico">{ikon}</span>
              <h3>{judul}</h3>
              <p className="muted small">{desk}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="stack">
        <h2>Isi bank soal</h2>
        <div className="grid3">
          {KATEGORI.map((k) => (
            <div key={k} className="card">
              <span className={`badge ${k}`}>{k}</span>
              <h3 style={{ marginTop: '.4rem' }}>{NAMA_KATEGORI[k]}</h3>
              <p className="muted small">{soalPerKategori(k).length} soal · simulasi {JUMLAH_SIMULASI[k]} soal · nilai maks {NILAI_MAKS[k]} · minimal {PASSING_GRADE[k]}</p>
              <ul className="subtes">
                {daftarSubtes(k).map((s) => (
                  <li key={s.nama}><span>{s.nama}</span><span className="muted">{s.jumlah}</span></li>
                ))}
              </ul>
              <a className="btn small" href={`#/latihan?k=${k}`}>Latihan {k}</a>
            </div>
          ))}
        </div>
        <p className="muted small">+ {KARTU.length} kartu hafalan. Dikerjakan {dijawab} soal berbeda.</p>
      </section>

      <section className="card stack">
        <div className="row between">
          <h3>Lencana ({dapat}/{BADGES.length})</h3>
          <span className="muted small">{g.xp} XP · combo terbaik {g.bestCombo} · survival terbaik {g.bestSurvival}</span>
        </div>
        <div className="badges">
          {BADGES.map((b) => (
            <div key={b.id} className={`badge-item ${g.badges[b.id] ? 'got' : ''}`} title={`${b.nama}: ${b.deskripsi}`}>
              <span className="ikon">{b.ikon}</span>
              <span className="small">{b.nama}</span>
            </div>
          ))}
        </div>
        <button className="btn small ghost" style={{ alignSelf: 'flex-start' }} onClick={() => { if (confirm('Reset XP, streak, dan lencana?')) resetGame(); }}>Reset game</button>
      </section>

      <p className="muted small">
        Format SKD: TWK 30, TIU 35, TKP 45 soal (110 soal, 100 menit). Benar = 5 poin (TWK/TIU), TKP 1–5 poin per opsi. Ambang batas formasi umum: TWK 65, TIU 80, TKP 166.
        Cek pengumuman resmi BKN/KemenPANRB untuk angka terkini. Soal di sini buatan sendiri, bukan soal asli ujian.
      </p>
    </>
  );
}
