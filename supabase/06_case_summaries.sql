-- =========================================================
-- PAALTU DATABASE — PART 6: AI CASE SUMMARIES FOR THE VET
-- When an owner starts a live chat or books an appointment, Paaltu AI
-- writes a short case summary (pet details, health log, recent AI chats,
-- food checks) so the vet knows the case before saying a word.
-- =========================================================
alter table public.expert_threads
  add column if not exists ai_summary    jsonb,
  add column if not exists ai_summary_at timestamptz;

alter table public.appointments
  add column if not exists ai_summary    jsonb,
  add column if not exists ai_summary_at timestamptz;

-- Only our server (secret key) may write the summary — never a browser.
-- Browsers keep permission to change just the columns the app really edits.
revoke update on public.expert_threads from anon, authenticated;
grant update (vet_id, status) on public.expert_threads to authenticated;

revoke update on public.appointments from anon, authenticated;
grant update (status) on public.appointments to authenticated;

-- Make Supabase notice the new columns straight away
notify pgrst, 'reload schema';
