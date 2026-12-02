-- Run this script in the Supabase SQL Editor to enable shared online voting.
-- The anon/public key is intended for browser use; never expose a service_role key.

create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  product_id text not null check (product_id in ('bookita', 'proyekin', 'loka', 'kerjakita', 'kala')),
  voter_name text check (voter_name is null or char_length(voter_name) <= 60),
  comment text check (comment is null or char_length(comment) <= 180),
  created_at timestamptz not null default now()
);

alter table public.votes enable row level security;

-- Portal only reads product IDs for the aggregate chart; names/comments are not fetched.
drop policy if exists "Anyone can read vote results" on public.votes;
create policy "Anyone can read vote results"
  on public.votes for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can submit a vote" on public.votes;
create policy "Anyone can submit a vote"
  on public.votes for insert
  to anon, authenticated
  with check (
    product_id in ('bookita', 'proyekin', 'loka', 'kerjakita', 'kala')
    and (voter_name is null or char_length(voter_name) <= 60)
    and (comment is null or char_length(comment) <= 180)
  );

grant select, insert on public.votes to anon, authenticated;
