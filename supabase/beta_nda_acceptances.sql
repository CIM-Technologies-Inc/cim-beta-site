-- Run once in the Supabase SQL editor (project of your choice).
-- Stores one row per acceptance of the Beta Confidentiality Agreement.
create table if not exists public.beta_nda_acceptances (
  id            bigint generated always as identity primary key,
  accepted_at   timestamptz not null default now(),
  invite_key    text not null,          -- short hash of the invite code (not the code itself)
  company       text not null,
  signer_name   text not null,
  signer_title  text not null,
  signer_email  text not null,
  nda_version   text not null,
  ip_address    text,
  user_agent    text
);
create index if not exists beta_nda_acceptances_lookup on public.beta_nda_acceptances (invite_key, nda_version);

-- Lock it down: only the server (service key) may read or write. No public policies.
alter table public.beta_nda_acceptances enable row level security;
