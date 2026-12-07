-- =========================================================
-- PAALTU DATABASE — PART 4: BOOKING HELPER
-- Owners can't see other people's appointments (RLS), but the booking
-- screen must know which time slots are taken. This function returns
-- ONLY the taken times for one vet — no names, no pets, no owners.
-- =========================================================
create or replace function public.booked_slots(p_vet_id uuid, p_from timestamptz, p_to timestamptz)
returns setof timestamptz
language sql
stable
security definer
set search_path = ''
as $$
  select starts_at
  from public.appointments
  where vet_id = p_vet_id
    and status <> 'cancelled'
    and starts_at >= p_from
    and starts_at < p_to;
$$;

grant execute on function public.booked_slots(uuid, timestamptz, timestamptz) to authenticated;
