import { supabase } from './supabase';

/** Key localStorage yang disinkronkan ke akun. Tema sengaja tidak ikut (preferensi per perangkat). */
export const SYNC_KEYS = ['cpns-progres', 'cpns-riwayat', 'cpns-hafalan', 'cpns-game', 'cpns-formasi-filter-v2', 'cpns-adaptif', 'cpns-sesi'];

let userId: string | null = null;
const antrean = new Map<string, string | null>(); // key -> nilai JSON (null = hapus)
let timer: ReturnType<typeof setTimeout> | undefined;

export function setUser(id: string | null) { userId = id; }
export const getUser = () => userId;

async function kirim() {
  timer = undefined;
  if (!userId || antrean.size === 0) return;
  const uid = userId;
  const batch = [...antrean];
  antrean.clear();
  const upserts = batch.filter(([, v]) => v !== null).map(([key, v]) => ({
    user_id: uid, key, value: JSON.parse(v as string), updated_at: new Date().toISOString(),
  }));
  const hapus = batch.filter(([, v]) => v === null).map(([k]) => k);
  if (upserts.length) await supabase.from('user_data').upsert(upserts);
  if (hapus.length) await supabase.from('user_data').delete().eq('user_id', uid).in('key', hapus);
}

function jadwalkan() {
  if (timer === undefined) timer = setTimeout(() => void kirim(), 1500);
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void kirim(); });
}

/** Ganti localStorage.setItem: simpan lokal, lalu antre kirim ke server bila login. */
export function tulis(key: string, nilai: string) {
  localStorage.setItem(key, nilai);
  if (userId && SYNC_KEYS.includes(key)) { antrean.set(key, nilai); jadwalkan(); }
}

export function hapusKey(key: string) {
  localStorage.removeItem(key);
  if (userId && SYNC_KEYS.includes(key)) { antrean.set(key, null); jadwalkan(); }
}

/**
 * Dipanggil sekali setelah login. Jika server punya data: server menang (timpa lokal).
 * Jika server kosong: data lokal yang sudah ada diunggah (migrasi progres lama).
 */
export async function tarikData(uid: string): Promise<void> {
  setUser(uid);
  const { data, error } = await supabase.from('user_data').select('key,value').eq('user_id', uid);
  if (error) throw error;
  if (data.length === 0) {
    for (const k of SYNC_KEYS) {
      const v = localStorage.getItem(k);
      if (v !== null) antrean.set(k, v);
    }
    if (antrean.size) await kirim();
    return;
  }
  const remote = new Map(data.map((r) => [r.key as string, JSON.stringify(r.value)]));
  for (const k of SYNC_KEYS) {
    const v = remote.get(k);
    if (v === undefined) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  }
}

/** Bersihkan data akun dari perangkat ini (saat keluar) agar tidak bocor ke akun lain. */
export async function bersihkanLokal() {
  await kirim();
  for (const k of SYNC_KEYS) localStorage.removeItem(k);
  setUser(null);
}
