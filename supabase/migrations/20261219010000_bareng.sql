-- Belajar bareng: nama panggilan dan aktivitas harian yang bisa dilihat sesama akun.
create table public.profil (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nama text not null check (char_length(nama) between 1 and 30),
  updated_at timestamptz not null default now()
);

create table public.aktivitas (
  user_id uuid not null references auth.users(id) on delete cascade,
  tanggal date not null,
  soal int not null default 0 check (soal >= 0),
  xp int not null default 0 check (xp >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, tanggal)
);

alter table public.profil enable row level security;
alter table public.aktivitas enable row level security;

-- Semua akun yang login boleh membaca (hanya nama dan jumlah soal/XP); menulis hanya milik sendiri.
create policy "baca semua profil" on public.profil
  for select to authenticated using (true);
create policy "tambah profil sendiri" on public.profil
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "ubah profil sendiri" on public.profil
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "baca semua aktivitas" on public.aktivitas
  for select to authenticated using (true);
create policy "tambah aktivitas sendiri" on public.aktivitas
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "ubah aktivitas sendiri" on public.aktivitas
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
