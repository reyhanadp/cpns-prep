import { useEffect, useMemo, useState } from 'react';
import { BIDANG, FILTER_AWAL, JENJANG, cari, prodiCocok, rupiah, type Dataset, type Filter } from '../lib/formasi';
import { useStored } from '../lib/storage';
import { TIDAK_TERCANTUM, infoLokasi } from '../lib/wilayah';

const HALAMAN = 30;

export function Formasi() {
  const [d, setD] = useState<Dataset | null>(null);
  const [err, setErr] = useState('');
  const [fTersimpan, setF] = useStored<Filter>('cpns-formasi-filter-v2', FILTER_AWAL);
  const f: Filter = { ...FILTER_AWAL, ...fTersimpan };
  const [lanjut, setLanjut] = useState(false);
  const [tampil, setTampil] = useState(HALAMAN);
  const [buka, setBuka] = useState<number | null>(null);

  useEffect(() => {
    fetch('/formasi.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(setD)
      .catch((e) => setErr(String(e.message ?? e)));
  }, []);

  const info = useMemo(() => (d ? infoLokasi(d.lokasi) : []), [d]);
  const daftarProv = useMemo(() => [...new Set(info.map((i) => i.prov))].filter((p) => p !== TIDAK_TERCANTUM).sort(), [info]);
  const hasil = useMemo(() => (d ? cari(d, f, info) : []), [d, f, info]);
  const prodiOk = useMemo(() => (d ? prodiCocok(d, f.jenjang, f.jurusan, f.bidang) : null), [d, f.jenjang, f.jurusan, f.bidang]);
  const totalKebutuhan = useMemo(() => hasil.reduce((a, h) => a + h.jumlah, 0), [hasil]);
  const set = (p: Partial<Filter>) => { setF({ ...f, ...p }); setTampil(HALAMAN); setBuka(null); };

  if (err) return <section className="card">Gagal memuat data formasi: {err}</section>;
  if (!d) return <section className="card muted">Memuat data formasi…</section>;

  return (
    <div className="stack">
      <section className="card stack">
        <h2>Cari formasi CPNS/PPPK</h2>
        <p className="muted small">
          Data dari SSCASN BKN (diambil {d.diambil}): {d.rows.length.toLocaleString('id-ID')} formasi. Filter dihitung di browser Anda; umur dan jurusan tidak dikirim ke mana pun.
          Selalu cek ulang persyaratan resmi di <a className="link" href="https://sscasn.bkn.go.id/daftar-formasi/" target="_blank" rel="noreferrer">sscasn.bkn.go.id</a>.
        </p>
        <div className="form-grid">
          <label>Umur Anda
            <input type="number" min={15} max={70} value={f.umur} onChange={(e) => set({ umur: e.target.value })} placeholder="mis. 29" />
          </label>
          <label>Pendidikan terakhir
            <select value={f.jenjang} onChange={(e) => set({ jenjang: e.target.value })}>
              {JENJANG.map((j) => <option key={j.v} value={j.v}>{j.label}</option>)}
            </select>
          </label>
          <label>Bidang / jurusan
            <select value={f.bidang} onChange={(e) => set({ bidang: e.target.value })}>
              <option value="">Semua bidang</option>
              {BIDANG.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
            </select>
          </label>
          <label>Provinsi (perkiraan)
            <select value={f.provinsi} onChange={(e) => set({ provinsi: e.target.value })}>
              <option value="">Semua provinsi</option>
              {daftarProv.map((p) => <option key={p} value={p}>{p}</option>)}
              <option value={TIDAK_TERCANTUM}>{TIDAK_TERCANTUM}</option>
            </select>
          </label>
          <label>Kota / nama unit (opsional)
            <input value={f.lokasi} onChange={(e) => set({ lokasi: e.target.value })} placeholder="mis. Bandung, Puskesmas, Balai" />
          </label>
        </div>
        <p className="muted small">Data SSCASN tidak memuat kota/provinsi: "lokasi" hanya nama unit kerja. Provinsi di sini ditebak dari nama tempat dalam nama unit (kota, kabupaten, kampus, rumah sakit), jadi bisa kurang lengkap. Cek lokasi penempatan pasti di SSCASN.</p>
        {BIDANG.find((b) => b.id === f.bidang)?.jabatan && (
          <label className="check">
            <input type="checkbox" checked={f.inti} onChange={(e) => set({ inti: e.target.checked })} /> Hanya jabatan inti bidang ini (mis. Pranata Komputer, bukan Auditor/Statistisi)
          </label>
        )}
        <p className="muted small">
          Menampilkan: {f.pengadaan === 'CPNS' ? 'CPNS' : f.pengadaan === 'PPPK' ? 'PPPK' : 'CPNS & PPPK'} · {f.jenis ? `formasi ${f.jenis.toLowerCase()}` : 'semua jenis formasi'}
          {f.umur ? ` · usia ${f.umur}` : ''}{f.jenjang ? ` · ${f.jenjang}` : ''}{f.bidang ? ` · ${BIDANG.find((b) => b.id === f.bidang)?.label}` : ''}
        </p>
        <button className="btn small" style={{ alignSelf: 'flex-start' }} onClick={() => setLanjut(!lanjut)}>{lanjut ? '▲ Sembunyikan filter lanjutan' : '▼ Filter lanjutan'}</button>
        {lanjut && (
          <div className="form-grid">
            <label>Jurusan (ketik sendiri)
              <input value={f.jurusan} onChange={(e) => set({ jurusan: e.target.value, bidang: '' })} placeholder="mis. teknik geodesi" />
            </label>
            <label>Nama jabatan
              <input value={f.jabatan} onChange={(e) => set({ jabatan: e.target.value })} placeholder="mis. analis, auditor" />
            </label>
            <label>Instansi
              <select value={f.instansi} onChange={(e) => set({ instansi: e.target.value })}>
                <option value="">Semua instansi</option>
                {[...d.instansi].sort().map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </label>
            <label>Jenis pengadaan
              <select value={f.pengadaan} onChange={(e) => set({ pengadaan: e.target.value })}>
                <option value="">CPNS & PPPK</option><option value="CPNS">CPNS</option><option value="PPPK">PPPK</option>
              </select>
            </label>
            <label>Jenis formasi
              <select value={f.jenis} onChange={(e) => set({ jenis: e.target.value })}>
                <option value="">Semua</option>
                {d.jenis.map((j) => <option key={j} value={j}>{j}</option>)}
              </select>
            </label>
            <label>Urutkan
              <select value={f.urut} onChange={(e) => set({ urut: e.target.value as Filter['urut'] })}>
                <option value="kebutuhan">Kebutuhan terbanyak</option><option value="gaji">Penghasilan tertinggi</option><option value="instansi">Instansi (A–Z)</option>
              </select>
            </label>
          </div>
        )}
        <div className="row between">
          <b>{hasil.length.toLocaleString('id-ID')} formasi · {totalKebutuhan.toLocaleString('id-ID')} kebutuhan</b>
          <button className="btn" onClick={() => { setF(FILTER_AWAL); setTampil(HALAMAN); }}>Reset filter</button>
        </div>
      </section>

      {hasil.slice(0, tampil).map((h) => {
        const r = d.rows[h.idx];
        const [, pg, jf, ins, jab, lok, jumlah, umin, umax, gmin, gmax, ps] = r;
        const terbuka = buka === h.idx;
        const lokasi = d.lokasi[lok].split(' | ');
        return (
          <article key={h.idx} className="card formasi">
            <header className="row between">
              <h3>{d.jabatan[jab]}</h3>
              <span className="badge TKP">{jumlah} kebutuhan</span>
            </header>
            <p className="muted small">{d.instansi[ins]} · {lokasi.slice(1).join(' › ') || lokasi[0]}</p>
            <div className="row small">
              <span className="chip-s">{d.pengadaan[pg]}</span>
              <span className="chip-s">{d.jenis[jf]}</span>
              <span className="chip-s">Usia {umin}–{umax} th</span>
              <span className="chip-s">{gmin || gmax ? `${rupiah(gmin)} – ${rupiah(gmax)}` : 'Penghasilan: -'}</span>
            </div>
            <button className="btn small" style={{ alignSelf: 'flex-start' }} onClick={() => setBuka(terbuka ? null : h.idx)}>
              {terbuka ? 'Tutup' : `Lihat pendidikan yang diterima (${ps.length})`}
            </button>
            {terbuka && (
              <div className="stack">
                {ps.length === 0 && <p className="muted small">Daftar prodi tidak dicantumkan. Lihat detail di SSCASN.</p>}
                <ul className="prodi">
                  {ps.map((p) => (
                    <li key={p} className={prodiOk?.has(p) ? 'cocok' : ''}>{d.prodi[p]}</li>
                  ))}
                </ul>
                <p className="muted small">Lokasi lengkap: {d.lokasi[lok]}</p>
                <p className="muted small">Provinsi (perkiraan): {info[lok]?.prov}</p>
              </div>
            )}
          </article>
        );
      })}
      {tampil < hasil.length && <button className="btn" onClick={() => setTampil(tampil + HALAMAN)}>Tampilkan lebih banyak ({hasil.length - tampil} lagi)</button>}
      {hasil.length === 0 && <section className="card muted">Tidak ada formasi yang cocok. Coba longgarkan filter (mis. kosongkan jurusan atau ganti jenis formasi).</section>}
    </div>
  );
}
