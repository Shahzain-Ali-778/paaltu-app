-- =========================================================
-- PAALTU DATABASE — PART 5: EMAIL OTP FOR SIGN-UP
-- Stores ONLY a scrambled (hashed) version of each code — never the code itself.
-- No RLS policies on purpose: browsers can't read or write this table at all.
-- Only our server (using the secret key) can.
-- =========================================================
create table public.email_otps (
  id          uuid primary key default gen_random_uuid(),
  email       text not null,
  code_hash   text not null,
  expires_at  timestamptz not null,
  attempts    int not null default 0,
  used        boolean not null default false,
  created_at  timestamptz not null default now()
);

create index on public.email_otps (email, created_at desc);

alter table public.email_otps enable row level security;
revoke all on public.email_otps from anon, authenticated;
grant select, insert, update, delete on public.email_otps to service_role;

-- Is this email already registered? (server-only helper)
create or replace function public.email_registered(p_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from auth.users where lower(email) = lower(p_email));
$$;

revoke execute on function public.email_registered(text) from public, anon, authenticated;
grant execute on function public.email_registered(text) to service_role;
