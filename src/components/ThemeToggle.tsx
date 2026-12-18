import { useEffect } from 'react';
import { useStored } from '../lib/storage';

export type Tema = 'terang' | 'gelap';

export function ThemeToggle() {
  const [tema, setTema] = useStored<Tema>('cpns-tema', 'terang');
  useEffect(() => {
    if (tema === 'gelap') document.documentElement.dataset.theme = 'dark';
    else delete document.documentElement.dataset.theme;
  }, [tema]);
  const gelap = tema === 'gelap';
  return (
    <button className="iconbtn" onClick={() => setTema(gelap ? 'terang' : 'gelap')} aria-label={gelap ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'} title={gelap ? 'Tema terang' : 'Tema gelap'}>
      {gelap ? '☀️' : '🌙'}
    </button>
  );
}
