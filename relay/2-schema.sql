-- One row per phone (device id). Run this in the Supabase SQL editor.
create table if not exists public.sculta_models (
  device      text primary key,
  rev         bigint      not null default 0,
  code        text        not null default '',
  note        text        not null default '',
  updated_at  timestamptz not null default now()
);

-- Nothing but the server (service role key) may touch this table.
alter table public.sculta_models enable row level security;
-- deliberately no policies: anon and authenticated roles get no access
