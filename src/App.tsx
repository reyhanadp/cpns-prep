import { useEffect, useState } from 'react';
import { Home } from './pages/Home';
import { Latihan } from './pages/Latihan';
import { Simulasi } from './pages/Simulasi';
import { RiwayatPage } from './pages/RiwayatPage';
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
  const NAV = [['/', 'Beranda'], ['/latihan', 'Latihan'], ['/simulasi', 'Simulasi SKD'], ['/riwayat', 'Riwayat']];
  return (
    <>
      <nav className="topbar">
        <a className="brand" href="#/">SKD CPNS</a>
        {NAV.map(([p, label]) => (
          <a key={p} href={`#${p}`} className={path === p ? 'active' : ''}>{label}</a>
        ))}
      </nav>
      <main className="container">
        {path === '/latihan' ? <Latihan key={k ?? 'x'} kategoriAwal={k ?? undefined} /> : path === '/simulasi' ? <Simulasi /> : path === '/riwayat' ? <RiwayatPage /> : <Home />}
      </main>
    </>
  );
}
