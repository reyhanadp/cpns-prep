import { useEffect, useState } from 'react';

const EVENT = 'navigasi';
const bersih = (p: string) => p.replace(/\/+$/, '') || '/';

export function pergi(url: string) {
  history.pushState(null, '', url);
  window.dispatchEvent(new Event(EVENT));
  window.scrollTo(0, 0);
}

/** Path (tanpa trailing slash) dan query string (tanpa "?") dari URL saat ini. */
export function useLokasi() {
  const baca = () => ({ path: bersih(location.pathname), query: location.search.slice(1) });
  const [lok, setLok] = useState(baca);
  useEffect(() => {
    const on = () => setLok(baca());
    window.addEventListener(EVENT, on);
    window.addEventListener('popstate', on);
    return () => { window.removeEventListener(EVENT, on); window.removeEventListener('popstate', on); };
  }, []);
  return lok;
}

/** Panggil sekali sebelum render: ubah URL lama /#/x jadi /x dan tangani klik link internal tanpa muat ulang. */
export function pasangNavigasi() {
  if (location.hash.startsWith('#/')) history.replaceState(null, '', location.hash.slice(1));
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest('a');
    if (!a || a.target || a.hasAttribute('download')) return;
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('/') || href.startsWith('//')) return;
    const u = new URL(href, location.origin);
    e.preventDefault();
    const tujuan = u.pathname + u.search;
    if (tujuan === location.pathname + location.search) window.scrollTo(0, 0);
    else pergi(tujuan);
  });
}
