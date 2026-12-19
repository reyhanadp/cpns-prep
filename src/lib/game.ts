import { useSyncExternalStore } from 'react';
import { tulis, hapusKey } from './sync';
import { laporAktivitas } from './bareng';

export type Stat = {
  xp: number;
  streak: number;
  hariTerakhir: string; // YYYY-MM-DD terakhir aktif
  harianTanggal: string; // tanggal penghitung target harian
  harianJumlah: number; // soal dijawab hari ini
  xpHari: number; // XP didapat hari ini
  totalJawab: number;
  totalBenar: number;
  bestCombo: number;
  bestSurvival: number;
  simulasiLolos: number;
  harianSelesai: number;
  harianSelesaiTanggal: string;
  sesiSempurna: number;
  badges: Record<string, number>;
};

export const TARGET_HARIAN = 20;
const KEY = 'cpns-game';
export const hariIni = () => new Date().toLocaleDateString('sv-SE');
const kemarin = () => new Date(Date.now() - 86400000).toLocaleDateString('sv-SE');

const awal = (): Stat => ({
  xp: 0, streak: 0, hariTerakhir: '', harianTanggal: '', harianJumlah: 0, xpHari: 0, totalJawab: 0, totalBenar: 0,
  bestCombo: 0, bestSurvival: 0, simulasiLolos: 0, harianSelesai: 0, harianSelesaiTanggal: '', sesiSempurna: 0, badges: {},
});

export const levelDari = (xp: number) => Math.floor(Math.sqrt(xp / 50)) + 1;
export const xpUntukLevel = (l: number) => 50 * (l - 1) ** 2;

export type Badge = { id: string; nama: string; deskripsi: string; ikon: string; ok: (s: Stat) => boolean };
export const BADGES: Badge[] = [
  { id: 'pertama', nama: 'Langkah Pertama', deskripsi: 'Jawab 1 soal', ikon: '🌱', ok: (s) => s.totalJawab >= 1 },
  { id: 'seratus', nama: 'Seratus Soal', deskripsi: 'Jawab 100 soal', ikon: '💯', ok: (s) => s.totalJawab >= 100 },
  { id: 'limaratus', nama: 'Rajin Banget', deskripsi: 'Jawab 500 soal', ikon: '📚', ok: (s) => s.totalJawab >= 500 },
  { id: 'combo5', nama: 'Panas!', deskripsi: 'Combo 5 benar beruntun', ikon: '🔥', ok: (s) => s.bestCombo >= 5 },
  { id: 'combo10', nama: 'Tak Terhentikan', deskripsi: 'Combo 10 benar beruntun', ikon: '⚡', ok: (s) => s.bestCombo >= 10 },
  { id: 'combo20', nama: 'Dewa Combo', deskripsi: 'Combo 20 benar beruntun', ikon: '👑', ok: (s) => s.bestCombo >= 20 },
  { id: 'streak3', nama: 'Konsisten 3 Hari', deskripsi: 'Streak 3 hari', ikon: '📅', ok: (s) => s.streak >= 3 },
  { id: 'streak7', nama: 'Seminggu Penuh', deskripsi: 'Streak 7 hari', ikon: '🗓️', ok: (s) => s.streak >= 7 },
  { id: 'streak30', nama: 'Sebulan Disiplin', deskripsi: 'Streak 30 hari', ikon: '🏆', ok: (s) => s.streak >= 30 },
  { id: 'level5', nama: 'Level 5', deskripsi: 'Capai level 5', ikon: '⭐', ok: (s) => levelDari(s.xp) >= 5 },
  { id: 'level10', nama: 'Level 10', deskripsi: 'Capai level 10', ikon: '🌟', ok: (s) => levelDari(s.xp) >= 10 },
  { id: 'lolos', nama: 'Lolos Passing Grade', deskripsi: 'Lolos 1 simulasi SKD', ikon: '🎓', ok: (s) => s.simulasiLolos >= 1 },
  { id: 'harian1', nama: 'Tantangan Harian', deskripsi: 'Selesaikan 1 tantangan harian', ikon: '🎯', ok: (s) => s.harianSelesai >= 1 },
  { id: 'surv10', nama: 'Bertahan Hidup', deskripsi: 'Skor 10 di mode Survival', ikon: '❤️', ok: (s) => s.bestSurvival >= 10 },
  { id: 'surv25', nama: 'Penyintas Sejati', deskripsi: 'Skor 25 di mode Survival', ikon: '🛡️', ok: (s) => s.bestSurvival >= 25 },
  { id: 'sempurna', nama: 'Sempurna', deskripsi: 'Sesi latihan ≥10 soal tanpa salah', ikon: '💎', ok: (s) => s.sesiSempurna >= 1 },
];

// ---- store ----
function muat(): Stat {
  try {
    return { ...awal(), ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Stat>) };
  } catch {
    return awal();
  }
}
let state: Stat = muat();
const subs = new Set<() => void>();
const subscribe = (f: () => void) => { subs.add(f); return () => subs.delete(f); };
export const useGame = () => useSyncExternalStore(subscribe, () => state);

export type Notif = { id: number; teks: string; ikon: string };
let notifs: Notif[] = [];
let nid = 0;
const nsubs = new Set<() => void>();
export const useNotif = () => useSyncExternalStore((f) => { nsubs.add(f); return () => nsubs.delete(f); }, () => notifs);
export const kirimNotif = (teks: string, ikon: string) => {
  const n = { id: ++nid, teks, ikon };
  notifs = [...notifs, n];
  nsubs.forEach((f) => f());
  setTimeout(() => { notifs = notifs.filter((x) => x.id !== n.id); nsubs.forEach((f) => f()); }, 4000);
};

function simpan(next: Stat, lvLama: number) {
  const h = hariIni();
  if (next.harianTanggal !== h) next = { ...next, harianTanggal: h, harianJumlah: 0, xpHari: 0 };
  if (next.xp > state.xp) next = { ...next, xpHari: next.xpHari + (next.xp - state.xp) };
  for (const b of BADGES) {
    if (!next.badges[b.id] && b.ok(next)) {
      next = { ...next, badges: { ...next.badges, [b.id]: Date.now() } };
      kirimNotif(`Lencana baru: ${b.nama}`, b.ikon);
    }
  }
  const lvBaru = levelDari(next.xp);
  if (lvBaru > lvLama) kirimNotif(`Naik ke level ${lvBaru}!`, '🚀');
  state = next;
  tulis(KEY, JSON.stringify(state));
  laporAktivitas(state.harianTanggal, state.harianJumlah, state.xpHari);
  subs.forEach((f) => f());
}

function segarkanHari(s: Stat): Stat {
  const h = hariIni();
  let n = s;
  if (n.harianTanggal !== h) n = { ...n, harianTanggal: h, harianJumlah: 0, xpHari: 0 };
  if (n.hariTerakhir !== h) n = { ...n, streak: n.hariTerakhir === kemarin() ? n.streak + 1 : 1, hariTerakhir: h };
  return n;
}

/** Dipanggil tiap soal dijawab. combo = combo SETELAH jawaban ini. Mengembalikan XP yang didapat. */
export function catatJawaban(benar: boolean, combo: number): number {
  const s = segarkanHari(state);
  const xp = benar ? 10 + Math.min(combo, 10) : 2;
  const harianLama = s.harianJumlah;
  simpan(
    { ...s, xp: s.xp + xp, totalJawab: s.totalJawab + 1, totalBenar: s.totalBenar + (benar ? 1 : 0), harianJumlah: s.harianJumlah + 1, bestCombo: Math.max(s.bestCombo, combo) },
    levelDari(state.xp),
  );
  if (harianLama + 1 === TARGET_HARIAN) kirimNotif(`Target harian ${TARGET_HARIAN} soal tercapai!`, '✅');
  return xp;
}
export const catatSesiSempurna = () => simpan({ ...state, sesiSempurna: state.sesiSempurna + 1 }, levelDari(state.xp));
export const catatSimulasi = (lulus: boolean) =>
  simpan({ ...state, xp: state.xp + (lulus ? 300 : 100), simulasiLolos: state.simulasiLolos + (lulus ? 1 : 0) }, levelDari(state.xp));
export const catatSurvival = (skor: number) =>
  simpan({ ...state, xp: state.xp + skor * 5, bestSurvival: Math.max(state.bestSurvival, skor) }, levelDari(state.xp));
export function catatHarian(): boolean {
  const h = hariIni();
  if (state.harianSelesaiTanggal === h) return false;
  simpan({ ...state, xp: state.xp + 50, harianSelesai: state.harianSelesai + 1, harianSelesaiTanggal: h }, levelDari(state.xp));
  return true;
}
export const resetGame = () => { state = awal(); hapusKey(KEY); subs.forEach((f) => f()); };
export const muatUlangGame = () => { state = muat(); subs.forEach((f) => f()); };
