import { useEffect, useState } from 'react';
import { Home } from './pages/Home';
import { Latihan } from './pages/Latihan';
import { Simulasi } from './pages/Simulasi';
import { RiwayatPage } from './pages/RiwayatPage';
import { Harian } from './pages/Harian';
import { Formasi } from './pages/Formasi';
import { Hafalan } from './pages/Hafalan';
import { Survival } from './pages/Survival';
import { StatusBar, Toasts } from './components/StatusBar';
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

export function App() {
  const hash = useHash();
  const [path, query = ''] = hash.slice(1).split('?');
  const k = new URLSearchParams(query).get('k') as Kategori | null;
  const NAV = [['/', 'Beranda'], ['/formasi', '🔎 Formasi'], ['/hafalan', '📇 Hafalan'], ['/harian', '🎯 Harian'], ['/survival', '❤️ Survival'], ['/latihan', 'Latihan'], ['/simulasi', 'Simulasi SKD'], ['/riwayat', 'Riwayat']];
  return (
    <>
      <nav className="topbar">
        <a className="brand" href="#/">SKD CPNS</a>
        {NAV.map(([p, label]) => (
          <a key={p} href={`#${p}`} className={path === p ? 'active' : ''}>{label}</a>
        ))}
        <StatusBar />
      </nav>
      <Toasts />
      <main className="container">
        {path === '/latihan' ? <Latihan key={k ?? 'x'} kategoriAwal={k ?? undefined} /> : path === '/simulasi' ? <Simulasi /> : path === '/hafalan' ? <Hafalan /> : path === '/formasi' ? <Formasi /> : path === '/harian' ? <Harian /> : path === '/survival' ? <Survival /> : path === '/riwayat' ? <RiwayatPage /> : <Home />}
      </main>
    </>
  );
}
