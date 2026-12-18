import { useEffect, useRef } from 'react';

type H = { pilih?: (i: number) => void; next?: () => void; prev?: () => void };

/** Pintasan keyboard: 1–5 / A–E memilih opsi, panah kanan/kiri pindah soal. */
export function useShortcuts(h: H) {
  const ref = useRef(h);
  ref.current = h;
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
      const k = e.key.toLowerCase();
      const idx = '12345'.indexOf(k) >= 0 && k.length === 1 ? '12345'.indexOf(k) : 'abcde'.indexOf(k);
      if (k.length === 1 && idx >= 0) { ref.current.pilih?.(idx); return; }
      if (k === 'arrowright') ref.current.next?.();
      else if (k === 'arrowleft') ref.current.prev?.();
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
}
