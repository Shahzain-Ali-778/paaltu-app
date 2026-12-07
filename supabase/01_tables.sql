-- =========================================================
-- PAALTU DATABASE — PART 1: TABLES
-- =========================================================

-- 1) PROFILES — one row per user (created automatically on sign-up)
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  city        text,
  created_at  timestamptz not null default now()
);

-- 2) PETS — each user can have many pets
create table public.pets (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name        text not null,
  species     text not null check (species in ('cat', 'dog', 'parrot')),
  breed       text,
  sex         text check (sex in ('male', 'female', 'unknown')) default 'unknown',
  birth_date  date,                      -- approximate is fine
  weight_kg   numeric(5, 2) check (weight_kg > 0),
  is_neutered boolean,
  notes       text,                      -- allergies, conditions, etc.
  photo_path  text,                      -- path in the 'pet-photos' storage bucket
  created_at  timestamptz not null default now()
);

-- 3) HEALTH LOGS — daily notes, symptoms, vaccines, weight, vet visits
create table public.health_logs (
  id          uuid primary key default gen_random_uuid(),
  pet_id      uuid not null references public.pets (id) on delete cascade,
  owner_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  log_date    date not null default current_date,
  entry_type  text not null default 'daily'
              check (entry_type in ('daily', 'symptom', 'vaccine', 'weight', 'vet_visit')),
  appetite    text check (appetite in ('normal', 'less', 'more', 'none')),
  mood        text check (mood in ('happy', 'normal', 'quiet', 'anxious', 'aggressive')),
  symptoms    text,
  weight_kg   numeric(5, 2) check (weight_kg > 0),
  notes       text,
  created_at  timestamptz not null default now()
);

-- 4) AI CHAT — conversations and their messages
create table public.conversations (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  pet_id      uuid references public.pets (id) on delete set null,
  title       text default 'New chat',
  created_at  timestamptz not null default now()
);

create table public.messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  owner_id        uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  role            text not null check (role in ('user', 'assistant')),
  content         text not null,
  safety_flag     text,                  -- e.g. 'toxic_food' or 'emergency' if the safety layer fired
  sources         jsonb,                 -- care cards the answer used (Phase 6)
  created_at      timestamptz not null default now()
);

-- 5) FOOD CHECKS — every food check result (also useful for your evaluation)
create table public.food_checks (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  pet_id      uuid references public.pets (id) on delete set null,
  food        text not null,
  verdict     text not null check (verdict in ('safe', 'risky', 'bad')),
  reason      text,
  decided_by  text not null check (decided_by in ('rules', 'ai')),
  created_at  timestamptz not null default now()
);

-- 6) CLINIC + VETS (demo clinic)
create table public.clinics (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  city        text,
  address     text,
  phone       text,
  is_demo     boolean not null default true
);

create table public.vets (
  id          uuid primary key default gen_random_uuid(),
  clinic_id   uuid not null references public.clinics (id) on delete cascade,
  profile_id  uuid unique references public.profiles (id) on delete set null,  -- the vet's login account
  name        text not null,
  specialty   text,
  species     text[] not null default '{cat,dog,parrot}',
  bio         text
);

-- 7) APPOINTMENTS
create table public.appointments (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  pet_id      uuid not null references public.pets (id) on delete cascade,
  vet_id      uuid not null references public.vets (id) on delete cascade,
  starts_at   timestamptz not null,
  reason      text,
  status      text not null default 'pending'
              check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  created_at  timestamptz not null default now()
);

-- A vet can't be double-booked (cancelled bookings don't count)
create unique index appointments_no_double_booking
  on public.appointments (vet_id, starts_at)
  where status <> 'cancelled';

-- 8) LIVE EXPERT CHAT
create table public.expert_threads (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  pet_id      uuid references public.pets (id) on delete set null,
  vet_id      uuid references public.vets (id) on delete set null,  -- empty until a vet picks it up
  topic       text not null,
  status      text not null default 'open' check (status in ('open', 'closed')),
  created_at  timestamptz not null default now()
);

create table public.expert_messages (
  id          uuid primary key default gen_random_uuid(),
  thread_id   uuid not null references public.expert_threads (id) on delete cascade,
  sender_id   uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  content     text not null,
  created_at  timestamptz not null default now()
);

-- Indexes so lookups stay fast
create index on public.pets (owner_id);
create index on public.health_logs (pet_id, log_date desc);
create index on public.conversations (owner_id);
create index on public.messages (conversation_id, created_at);
create index on public.food_checks (owner_id);
create index on public.appointments (owner_id);
create index on public.appointments (vet_id, starts_at);
create index on public.expert_threads (owner_id);
create index on public.expert_threads (vet_id);
create index on public.expert_messages (thread_id, created_at);