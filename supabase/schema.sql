-- Jammie's Jim Jam — Minimal Supabase Postgres Schema (2 tables)
-- Run this in your Supabase SQL Editor if enabling Supabase persistence.

create table if not exists public.sessions (
  id text primary key,
  brand_name text not null,
  brand_url text,
  brand_pitch text,
  vibe text not null default 'Witty',
  source_mode text not null default 'fallback_ai',
  rounds jsonb not null,
  brand_memory_tip text,
  banned_words jsonb,
  answers jsonb,
  score integer,
  verdict jsonb,
  referred_by_session_id text,
  utm_source text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists idx_sessions_referred_by
  on public.sessions (referred_by_session_id)
  where referred_by_session_id is not null;

create table if not exists public.events (
  id text primary key,
  session_id text,
  event_type text not null,
  utm_source text,
  created_at timestamptz not null default now()
);

create index if not exists idx_events_type_created
  on public.events (event_type, created_at desc);
