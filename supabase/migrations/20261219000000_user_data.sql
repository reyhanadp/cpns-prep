-- Progres belajar per akun: satu baris per (user, key localStorage).
create table public.user_data (
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.user_data enable row level security;

create policy "baca data sendiri" on public.user_data
  for select to authenticated using (user_id = (select auth.uid()));
create policy "tambah data sendiri" on public.user_data
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "ubah data sendiri" on public.user_data
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "hapus data sendiri" on public.user_data
  for delete to authenticated using (user_id = (select auth.uid()));
