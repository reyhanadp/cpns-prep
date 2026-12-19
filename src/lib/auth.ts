import { useEffect, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { bersihkanLokal, setUser, tarikData } from './sync';
import { muatUlangGame } from './game';
import { muatUlangAdaptif } from './adaptif';

export type Fase = 'memuat' | 'keluar' | 'siap';

export function useAuth() {
  const [fase, setFase] = useState<Fase>('memuat');
  const [email, setEmail] = useState('');
  const [peringatan, setPeringatan] = useState('');
  const uidTerakhir = useRef<string | null>(null);

  useEffect(() => {
    const terapkan = async (session: Session | null) => {
      if (!session) {
        uidTerakhir.current = null;
        setUser(null);
        setFase('keluar');
        return;
      }
      // Event SIGNED_IN bisa terpicu ulang (mis. tab kembali aktif): jangan tarik data dua kali.
      if (uidTerakhir.current === session.user.id) return;
      uidTerakhir.current = session.user.id;
      setEmail(session.user.email ?? '');
      try {
        await tarikData(session.user.id);
        setPeringatan('');
      } catch {
        setUser(null); // gagal tarik: jangan sampai data lokal usang menimpa server
        setPeringatan('Tidak bisa sinkron ke server. Progres hanya tersimpan di perangkat ini untuk sementara.');
      }
      muatUlangGame();
      muatUlangAdaptif();
      setFase('siap');
    };
    void supabase.auth.getSession().then(({ data }) => terapkan(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setTimeout(() => void terapkan(session), 0);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const keluar = async () => {
    await bersihkanLokal();
    muatUlangGame();
    muatUlangAdaptif();
    await supabase.auth.signOut();
  };

  return { fase, email, peringatan, keluar };
}
