-- =========================================================
-- PAALTU DATABASE — PART 2: SECURITY (RLS) + AUTOMATIC PROFILE
-- =========================================================

-- ---------- Helper functions ----------
-- Returns the vets.id of the logged-in user, or null if they're not a vet
create or replace function public.my_vet_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select id from public.vets where profile_id = (select auth.uid()) limit 1;
$$;

-- True if the logged-in vet is linked to this pet (via an appointment or expert chat)
create or replace function public.vet_can_see_pet(p_pet_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.appointments a
    where a.pet_id = p_pet_id and a.vet_id = public.my_vet_id()
  ) or exists (
    select 1 from public.expert_threads t
    where t.pet_id = p_pet_id and t.vet_id = public.my_vet_id()
  );
$$;

-- True if the logged-in user is part of this expert chat thread
create or replace function public.can_access_thread(p_thread_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.expert_threads t
    where t.id = p_thread_id
      and (t.owner_id = (select auth.uid()) or t.vet_id = public.my_vet_id())
  );
$$;

grant execute on function public.my_vet_id() to authenticated;
grant execute on function public.vet_can_see_pet(uuid) to authenticated;
grant execute on function public.can_access_thread(uuid) to authenticated;

-- ---------- Create a profile automatically when someone signs up ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Table permissions (RLS below decides WHICH rows) ----------
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on
  public.pets, public.health_logs, public.conversations, public.messages,
  public.food_checks, public.appointments, public.expert_threads, public.expert_messages
  to authenticated;
grant select on public.clinics, public.vets to authenticated;

-- ---------- Turn on Row Level Security for every table ----------
alter table public.profiles        enable row level security;
alter table public.pets            enable row level security;
alter table public.health_logs     enable row level security;
alter table public.conversations   enable row level security;
alter table public.messages        enable row level security;
alter table public.food_checks     enable row level security;
alter table public.clinics         enable row level security;
alter table public.vets            enable row level security;
alter table public.appointments    enable row level security;
alter table public.expert_threads  enable row level security;
alter table public.expert_messages enable row level security;

-- ---------- PROFILES ----------
create policy "Users see their own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "Vets see profiles of owners they work with"
  on public.profiles for select to authenticated
  using (
    exists (select 1 from public.appointments a
            where a.owner_id = profiles.id and a.vet_id = public.my_vet_id())
    or exists (select 1 from public.expert_threads t
               where t.owner_id = profiles.id and t.vet_id = public.my_vet_id())
  );

create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ---------- PETS ----------
create policy "Owners manage their own pets"
  on public.pets for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "Vets see pets they are treating"
  on public.pets for select to authenticated
  using (public.vet_can_see_pet(id));

-- ---------- HEALTH LOGS ----------
create policy "Owners manage logs of their own pets"
  on public.health_logs for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (
    owner_id = (select auth.uid())
    and exists (select 1 from public.pets p where p.id = pet_id and p.owner_id = (select auth.uid()))
  );

create policy "Vets read logs of pets they are treating"
  on public.health_logs for select to authenticated
  using (public.vet_can_see_pet(pet_id));

-- ---------- AI CHAT ----------
create policy "Owners manage their own conversations"
  on public.conversations for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "Owners manage their own messages"
  on public.messages for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (
    owner_id = (select auth.uid())
    and exists (select 1 from public.conversations c
                where c.id = conversation_id and c.owner_id = (select auth.uid()))
  );

-- ---------- FOOD CHECKS ----------
create policy "Owners manage their own food checks"
  on public.food_checks for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- ---------- CLINICS + VETS (read-only for everyone logged in) ----------
create policy "Logged-in users can see clinics"
  on public.clinics for select to authenticated
  using (true);

create policy "Logged-in users can see vets"
  on public.vets for select to authenticated
  using (true);

-- ---------- APPOINTMENTS ----------
create policy "Owners see their own appointments"
  on public.appointments for select to authenticated
  using (owner_id = (select auth.uid()));

create policy "Owners book for their own pets"
  on public.appointments for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and status = 'pending'
    and starts_at > now()
    and exists (select 1 from public.pets p where p.id = pet_id and p.owner_id = (select auth.uid()))
  );

create policy "Owners can cancel their own appointments"
  on public.appointments for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()) and status in ('pending', 'cancelled'));

create policy "Vets see their own appointments"
  on public.appointments for select to authenticated
  using (vet_id = public.my_vet_id());

create policy "Vets update their own appointments"
  on public.appointments for update to authenticated
  using (vet_id = public.my_vet_id())
  with check (vet_id = public.my_vet_id());

-- ---------- LIVE EXPERT CHAT ----------
create policy "Owners see their own expert threads"
  on public.expert_threads for select to authenticated
  using (owner_id = (select auth.uid()));

create policy "Owners start expert threads"
  on public.expert_threads for insert to authenticated
  with check (owner_id = (select auth.uid()) and vet_id is null);

create policy "Owners delete their own expert threads"
  on public.expert_threads for delete to authenticated
  using (owner_id = (select auth.uid()));

create policy "Vets see open threads and their own"
  on public.expert_threads for select to authenticated
  using (
    public.my_vet_id() is not null
    and (vet_id is null or vet_id = public.my_vet_id())
  );

create policy "Vets pick up and close threads"
  on public.expert_threads for update to authenticated
  using (public.my_vet_id() is not null and (vet_id is null or vet_id = public.my_vet_id()))
  with check (vet_id = public.my_vet_id());

create policy "Participants read thread messages"
  on public.expert_messages for select to authenticated
  using (public.can_access_thread(thread_id));

create policy "Participants send thread messages"
  on public.expert_messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and public.can_access_thread(thread_id));