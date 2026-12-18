import { createClient } from '@supabase/supabase-js';

// URL dan publishable key memang publik (aman di kode). Akses data dijaga RLS di tabel user_data.
const URL = import.meta.env.VITE_SUPABASE_URL ?? 'https://aqemgbeahkdvpuqxznel.supabase.co';
const KEY = import.meta.env.VITE_SUPABASE_KEY ?? 'sb_publishable_isKXmbfwN13XBSeiFSAAEg_4t9j1ILy';

export const supabase = createClient(URL, KEY);
