import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';
import { getUser } from './sync';

export type Aktivitas = { user_id: string; tanggal: string; soal: number; xp: number };

export const MINIMAL_HARI = 10; // soal per hari agar dihitung "aktif" untuk streak bersama

// ---- tanggal (string YYYY-MM-DD, zona waktu lokal) ----
const parse = (t: string) => new Date(`${t}T00:00:00`);
const fmt = (d: Date) => d.toLocaleDateString('sv-SE');
export const tambahHari = (t: string, n: number) => { const d = parse(t); d.setDate(d.getDate() + n); return fmt(d); };
/** Senin pada minggu yang memuat tanggal t. */
export const awalMinggu = (t: string) => { const d = parse(t); return tambahHari(t, -((d.getDay() + 6) % 7)); };

// ---- hitung (murni, diuji) ----
export type Ringkas = { soal: number; xp: number };

/** Total soal/XP per user pada rentang [dari, sampai] (inklusif). */
export function ringkasRentang(rows: Aktivitas[], dari: string, sampai: string): Record<string, Ringkas> {
  const out: Record<string, Ringkas> = {};
  for (const r of rows) {
    if (r.tanggal < dari || r.tanggal > sampai) continue;
    const o = (out[r.user_id] ??= { soal: 0, xp: 0 });
    o.soal += r.soal;
    o.xp += r.xp;
  }
  return out;
}

/**
 * Streak bersama: jumlah hari berturut-turut ketika SEMUA akun yang aktif menjawab >= minimal soal.
 * Kalau hari ini belum lengkap, hitung mundur dari kemarin (hari ini masih bisa dikejar).
 * Butuh minimal 2 akun; kalau tidak, 0.
 */
export function streakBersama(rows: Aktivitas[], hari: string, minimal = MINIMAL_HARI): { streak: number; hariIniLengkap: boolean; pasangan: number } {
  const users = [...new Set(rows.map((r) => r.user_id))];
  if (users.length < 2) return { streak: 0, hariIniLengkap: false, pasangan: users.length };
  const soalHari = new Map<string, number>();
  for (const r of rows) soalHari.set(`${r.user_id}|${r.tanggal}`, (soalHari.get(`${r.user_id}|${r.tanggal}`) ?? 0) + r.soal);
  const lengkap = (t: string) => users.every((u) => (soalHari.get(`${u}|${t}`) ?? 0) >= minimal);
  const hariIniLengkap = lengkap(hari);
  let t = hariIniLengkap ? hari : tambahHari(hari, -1);
  let streak = 0;
  while (lengkap(t) && streak < 400) { streak++; t = tambahHari(t, -1); }
  return { streak, hariIniLengkap, pasangan: users.length };
}

// ---- kirim aktivitas (debounce) ----
let tertunda: Aktivitas | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

async function kirimAktivitas() {
  timer = undefined;
  const uid = getUser();
  const a = tertunda;
  tertunda = null;
  if (!uid || !a) return;
  await supabase.from('aktivitas').upsert({ user_id: uid, tanggal: a.tanggal, soal: a.soal, xp: a.xp, updated_at: new Date().toISOString() });
}
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void kirimAktivitas(); });
}

/** Dipanggil tiap statistik hari ini berubah. Nilai absolut hari itu (bukan selisih). */
export function laporAktivitas(tanggal: string, soal: number, xp: number) {
  if (!getUser() || !tanggal) return;
  tertunda = { user_id: '', tanggal, soal, xp };
  if (timer === undefined) timer = setTimeout(() => void kirimAktivitas(), 2000);
}

// ---- ambil data ----
export type DataBareng = {
  saya: string;
  nama: Record<string, string>;
  rows: Aktivitas[];
};

const namaDariEmail = (email: string) => {
  const n = email.split('@')[0].replace(/[._-]+/g, ' ').trim().slice(0, 30);
  return n ? n[0].toUpperCase() + n.slice(1) : 'Pelajar';
};

export async function ambilBareng(hari: string): Promise<DataBareng> {
  const { data: u } = await supabase.auth.getUser();
  const saya = u.user?.id;
  if (!saya) throw new Error('belum login');
  const dari = tambahHari(hari, -60);
  const [p, a] = await Promise.all([
    supabase.from('profil').select('user_id,nama'),
    supabase.from('aktivitas').select('user_id,tanggal,soal,xp').gte('tanggal', dari),
  ]);
  if (p.error) throw p.error;
  if (a.error) throw a.error;
  const nama: Record<string, string> = Object.fromEntries(p.data.map((r) => [r.user_id as string, r.nama as string]));
  if (!nama[saya]) {
    const baru = namaDariEmail(u.user?.email ?? '');
    const { error } = await supabase.from('profil').upsert({ user_id: saya, nama: baru });
    if (!error) nama[saya] = baru;
  }
  return { saya, nama, rows: a.data as Aktivitas[] };
}

export async function simpanNama(nama: string) {
  const uid = getUser();
  const n = nama.trim().slice(0, 30);
  if (!uid || !n) return false;
  const { error } = await supabase.from('profil').upsert({ user_id: uid, nama: n, updated_at: new Date().toISOString() });
  return !error;
}

export function useBareng(hari: string) {
  const [data, setData] = useState<DataBareng | null>(null);
  const [galat, setGalat] = useState(false);
  const muat = useCallback(async () => {
    try { setData(await ambilBareng(hari)); setGalat(false); } catch { setGalat(true); }
  }, [hari]);
  useEffect(() => {
    void muat();
    const t = setInterval(() => void muat(), 60000);
    return () => clearInterval(t);
  }, [muat]);
  return { data, galat, muat };
}
