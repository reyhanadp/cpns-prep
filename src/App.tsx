import { useEffect, useState } from 'react';
import { Home } from './pages/Home';
import { Latihan } from './pages/Latihan';
import { Simulasi } from './pages/Simulasi';
import { RiwayatPage } from './pages/RiwayatPage';
import { Harian } from './pages/Harian';
import { Survival } from './pages/Survival';
import { Formasi } from './pages/Formasi';
import { Hafalan } from './pages/Hafalan';
import { Bareng } from './pages/Bareng';
import { StatusBar, Toasts } from './components/StatusBar';
import { ThemeToggle } from './components/ThemeToggle';
import { BelajarTabs, TAB_BELAJAR } from './components/BelajarTabs';
import { Login } from './components/Login';
import { useAuth } from './lib/auth';
import type { Kategori } from './data/types';

function useHash() {
  const [hash, setHash] = useState(location.hash || '#/');
  useEffect(() => {
    const on = () => { setHash(location.hash || '#/'); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}

// [bagian aktif, path tujuan, ikon, label]
const NAV = [
  ['/', '/', '🏠', 'Beranda'],
  ['belajar', '/latihan', '📚', 'Belajar'],
  ['/simulasi', '/simulasi', '⏱️', 'Simulasi'],
  ['/formasi', '/formasi', '🔎', 'Formasi'],
  ['/riwayat', '/riwayat', '📈', 'Riwayat'],
] as const;

export function App() {
  const auth = useAuth();
  if (auth.fase === 'memuat') return <main className="container"><p className="muted">Memuat…</p></main>;
  if (auth.fase === 'keluar') return <Login />;
  return <Isi email={auth.email} peringatan={auth.peringatan} keluar={auth.keluar} />;
}

function Isi({ email, peringatan, keluar }: { email: string; peringatan: string; keluar: () => void }) {
  const hash = useHash();
  const [path, query = ''] = hash.slice(1).split('?');
  const qs = new URLSearchParams(query);
  const k = qs.get('k') as Kategori | null;
  const inBelajar = TAB_BELAJAR.some(([p]) => p === path);
  const aktif = (key: string) => (key === 'belajar' ? inBelajar : key === path);

  return (
    <>
      <header className="topbar">
        <a className="brand" href="#/"><span className="logo">S</span>SKD CPNS</a>
        <nav className="navlinks" aria-label="Menu utama">
          {NAV.map(([key, to, , label]) => (
            <a key={key} href={`#${to}`} className={aktif(key) ? 'active' : ''} aria-current={aktif(key) ? 'page' : undefined}>{label}</a>
          ))}
        </nav>
        <div className="right"><StatusBar /><ThemeToggle /><button className="iconbtn" onClick={keluar} aria-label={`Keluar (${email})`} title={`Keluar (${email})`}>🚪</button></div>
      </header>
      <main className="container stack">
        {peringatan && <div className="card" role="alert" style={{ color: 'var(--warn)' }}>{peringatan}</div>}
        {inBelajar && <BelajarTabs path={path} />}
        {path === '/latihan' ? <Latihan key={(k ?? 'x') + qs.get('cepat') + qs.get('salah')} kategoriAwal={k ?? undefined} langsung={qs.get('cepat') === '1'} ulangSalah={qs.get('salah') === '1'} />
          : path === '/hafalan' ? <Hafalan />
          : path === '/harian' ? <Harian />
          : path === '/bareng' ? <Bareng />
          : path === '/survival' ? <Survival />
          : path === '/simulasi' ? <Simulasi />
          : path === '/formasi' ? <Formasi />
          : path === '/riwayat' ? <RiwayatPage />
          : <Home />}
      </main>
      <Toasts />
      <nav className="bottomnav" aria-label="Menu utama (ponsel)">
        {NAV.map(([key, to, ikon, label]) => (
          <a key={key} href={`#${to}`} className={aktif(key) ? 'active' : ''} aria-current={aktif(key) ? 'page' : undefined}><span className="i">{ikon}</span>{label}</a>
        ))}
      </nav>
    </>
  );
}
