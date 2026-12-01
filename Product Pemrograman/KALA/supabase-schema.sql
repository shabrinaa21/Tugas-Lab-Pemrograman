-- Skema Database Supabase untuk KALA (Kalender Konten & Leads UMKM)
-- Jalankan script ini di Supabase Dashboard -> SQL Editor

create table if not exists public.kala_contents (
  id text primary key,
  title text not null,
  date date not null,
  platform text not null default 'Instagram',
  format text default 'Reels / Video Pendek',
  pillar text default 'Promosi',
  status text not null default 'Ide',
  notes text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.kala_leads (
  id text primary key,
  name text not null,
  phone text not null,
  source text not null default 'Instagram',
  content_id text references public.kala_contents(id) on delete set null,
  product text not null,
  value numeric not null default 0,
  status text not null default 'Baru',
  followup_date date,
  notes text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_kala_contents_date on public.kala_contents (date);
create index if not exists idx_kala_leads_status on public.kala_leads (status);
create index if not exists idx_kala_leads_followup on public.kala_leads (followup_date);

-- Aktifkan Row Level Security (RLS)
alter table public.kala_contents enable row level security;
alter table public.kala_leads enable row level security;

-- Policy terbuka untuk prototipe statis (sesuaikan dengan auth jika naik ke produksi)
create policy "Allow public read/write contents"
  on public.kala_contents
  for all
  using (true)
  with check (true);

create policy "Allow public read/write leads"
  on public.kala_leads
  for all
  using (true)
  with check (true);
