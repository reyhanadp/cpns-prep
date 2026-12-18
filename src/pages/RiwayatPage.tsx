import { RIWAYAT_KEY, useStored, type Riwayat } from '../lib/storage';

export function RiwayatPage() {
  const [riwayat, setRiwayat] = useStored<Riwayat[]>(RIWAYAT_KEY, []);
  return (
    <section className="card stack">
      <h2>Riwayat simulasi</h2>
      {riwayat.length === 0 ? (
        <p className="muted">Belum ada simulasi yang diselesaikan.</p>
      ) : (
        <>
          <table>
            <thead><tr><th>Tanggal</th><th>TWK</th><th>TIU</th><th>TKP</th><th>Total</th><th>Hasil</th></tr></thead>
            <tbody>
              {riwayat.map((r) => (
                <tr key={r.tanggal}>
                  <td>{new Date(r.tanggal).toLocaleString('id-ID')}</td>
                  <td>{r.skor.TWK}</td><td>{r.skor.TIU}</td><td>{r.skor.TKP}</td>
                  <td><b>{r.total}</b></td>
                  <td className={r.lulus ? 'ok-text' : 'gagal-text'}>{r.lulus ? 'Lolos' : 'Belum'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="btn" onClick={() => { if (confirm('Hapus riwayat?')) setRiwayat([]); }}>Hapus riwayat</button>
        </>
      )}
    </section>
  );
}
