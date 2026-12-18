import { useState } from 'react';
import { supabase } from '../lib/supabase';

function pesan(m: string) {
  if (/invalid login/i.test(m)) return 'Email atau password salah.';
  if (/already registered|already been registered/i.test(m)) return 'Email sudah terdaftar. Silakan masuk.';
  if (/at least|weak|short/i.test(m)) return 'Password minimal 6 karakter.';
  if (/confirm/i.test(m)) return 'Email belum dikonfirmasi.';
  if (/rate|too many/i.test(m)) return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
  if (/signups? not allowed|disabled/i.test(m)) return 'Pendaftaran akun baru sedang ditutup.';
  return m;
}

export function Login() {
  const [daftar, setDaftar] = useState(false);
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [sibuk, setSibuk] = useState(false);

  const kirim = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(''); setInfo(''); setSibuk(true);
    const { data, error } = daftar
      ? await supabase.auth.signUp({ email: email.trim(), password: pw })
      : await supabase.auth.signInWithPassword({ email: email.trim(), password: pw });
    setSibuk(false);
    if (error) { setErr(pesan(error.message)); return; }
    if (daftar && !data.session) setInfo('Akun dibuat. Cek email untuk konfirmasi, lalu masuk.');
  };

  return (
    <main className="container stack" style={{ maxWidth: 420, marginTop: '8vh' }}>
      <div className="card stack">
        <div style={{ textAlign: 'center' }}>
          <span className="logo" style={{ display: 'inline-grid' }}>S</span>
          <h1 style={{ margin: '.5rem 0 0' }}>SKD CPNS</h1>
          <p className="muted" style={{ margin: 0 }}>{daftar ? 'Buat akun supaya progres tersimpan.' : 'Masuk untuk melanjutkan progres.'}</p>
        </div>
        <form className="stack" onSubmit={kirim}>
          <label className="stack" style={{ gap: '.25rem' }}>Email
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="stack" style={{ gap: '.25rem' }}>Password
            <input type="password" required minLength={6} autoComplete={daftar ? 'new-password' : 'current-password'} value={pw} onChange={(e) => setPw(e.target.value)} />
          </label>
          {err && <div role="alert" style={{ color: 'var(--bad)' }}>{err}</div>}
          {info && <div role="status" style={{ color: 'var(--ok)' }}>{info}</div>}
          <button className="btn primary" disabled={sibuk}>{sibuk ? 'Memproses…' : daftar ? 'Daftar' : 'Masuk'}</button>
        </form>
        <button className="btn" type="button" onClick={() => { setDaftar(!daftar); setErr(''); setInfo(''); }}>
          {daftar ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}
        </button>
      </div>
    </main>
  );
}
