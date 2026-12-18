import { TARGET_HARIAN, hariIni, levelDari, useGame, useNotif, xpUntukLevel } from '../lib/game';

export function StatusBar() {
  const g = useGame();
  const lv = levelDari(g.xp);
  const dasar = xpUntukLevel(lv);
  const next = xpUntukLevel(lv + 1);
  const pct = Math.min(100, ((g.xp - dasar) / (next - dasar)) * 100);
  const aktifHariIni = g.hariTerakhir === hariIni();
  return (
    <div className="status" title={`${g.xp} XP · ${next - g.xp} XP lagi ke level ${lv + 1}`}>
      <span className={`streak ${aktifHariIni ? 'on' : ''}`}>🔥 {g.streak}</span>
      <span className="lv">Lv {lv}</span>
      <div className="xpbar"><div style={{ width: `${pct}%` }} /></div>
      <span className="muted small">{g.harianTanggal === hariIni() ? g.harianJumlah : 0}/{TARGET_HARIAN}</span>
    </div>
  );
}

export function Toasts() {
  const list = useNotif();
  return (
    <div className="toasts">
      {list.map((n) => (
        <div key={n.id} className="toast"><span>{n.ikon}</span> {n.teks}</div>
      ))}
    </div>
  );
}
