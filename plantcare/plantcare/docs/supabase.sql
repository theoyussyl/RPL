-- Jalankan di Supabase → SQL Editor. Satu baris per pengguna berisi seluruh daftar tanaman.
create table if not exists plant_lists (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '[]',
  updated_at timestamptz not null default now()
);

alter table plant_lists enable row level security;

-- Row Level Security: setiap pengguna hanya bisa mengakses barisnya sendiri
create policy "baca milik sendiri"   on plant_lists for select using (auth.uid() = user_id);
create policy "tambah milik sendiri" on plant_lists for insert with check (auth.uid() = user_id);
create policy "ubah milik sendiri"   on plant_lists for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "hapus milik sendiri"  on plant_lists for delete using (auth.uid() = user_id);
