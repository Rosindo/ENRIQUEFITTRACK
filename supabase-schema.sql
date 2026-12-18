-- Ejecuta este script en Supabase > SQL Editor.
create table if not exists public.fittrack_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.fittrack_data enable row level security;

drop policy if exists "Users can read own FIT TRACK data" on public.fittrack_data;
create policy "Users can read own FIT TRACK data"
on public.fittrack_data for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert own FIT TRACK data" on public.fittrack_data;
create policy "Users can insert own FIT TRACK data"
on public.fittrack_data for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update own FIT TRACK data" on public.fittrack_data;
create policy "Users can update own FIT TRACK data"
on public.fittrack_data for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- No se crea ninguna política pública: cada usuario solo accede a su propia fila.
