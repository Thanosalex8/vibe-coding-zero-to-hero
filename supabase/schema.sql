-- Vibe Coding: From Zero to Hero — Supabase schema (CLAUDE.md §8)
-- Τρέχει μία φορά στο Supabase → SQL Editor. Ασφαλές να ξανατρέξει (idempotent).
-- Αρχή: RLS σε κάθε πίνακα + column-level grants. Τίποτα δεν είναι ανοιχτό αν δεν ορίζεται ρητά εδώ.
-- Ο ιδιοκτήτης γράφει απαντήσεις με το service_role key (παρακάμπτει RLS), μόνο τοπικά.

-- ============ progress: ✓ «διαβάστηκε» ανά χρήστη ============
create table if not exists public.progress (
  user_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id text not null check (char_length(lesson_id) between 3 and 120),
  done_at   timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
alter table public.progress enable row level security;

drop policy if exists progress_select_own on public.progress;
drop policy if exists progress_insert_own on public.progress;
drop policy if exists progress_update_own on public.progress;
create policy progress_select_own on public.progress for select to authenticated using (user_id = auth.uid());
create policy progress_insert_own on public.progress for insert to authenticated with check (user_id = auth.uid());
create policy progress_update_own on public.progress for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke all on public.progress from anon, authenticated;
grant select, insert, update on public.progress to authenticated;

-- ============ questions: ερωτήσεις πάνω στα μαθήματα ============
create table if not exists public.questions (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id      text not null check (char_length(lesson_id) between 3 and 120),
  lesson_version int  not null default 1 check (lesson_version >= 1),
  quote          text not null check (char_length(quote) between 1 and 600),
  context_before text not null default '' check (char_length(context_before) <= 200),
  context_after  text not null default '' check (char_length(context_after) <= 200),
  block_path     text check (block_path is null or char_length(block_path) <= 120),
  question       text not null check (char_length(question) between 3 and 1000),
  status         text not null default 'pending' check (status in ('pending', 'answered', 'hidden')),
  answer         text check (answer is null or char_length(answer) <= 6000),
  answered_at    timestamptz,
  created_at     timestamptz not null default now()
);
create index if not exists questions_lesson_idx on public.questions (lesson_id, status);
create index if not exists questions_user_idx on public.questions (user_id, created_at);
alter table public.questions enable row level security;

drop policy if exists questions_select on public.questions;
drop policy if exists questions_insert_own on public.questions;
-- Βλέπεις: όλες τις απαντημένες (και ανώνυμος επισκέπτης) + τις δικές σου που δεν είναι κρυμμένες.
create policy questions_select on public.questions for select to anon, authenticated
  using (status = 'answered' or (user_id = auth.uid() and status <> 'hidden'));
-- Προσθέτεις μόνο δικές σου, πάντα pending, χωρίς απάντηση. Δεν υπάρχει policy update/delete → απαγορεύονται.
create policy questions_insert_own on public.questions for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending' and answer is null and answered_at is null);

revoke all on public.questions from anon, authenticated;
-- Ο επισκέπτης δεν βλέπει user_id. Ο συνδεδεμένος το βλέπει (για «οι δικές μου»).
grant select (id, lesson_id, lesson_version, quote, context_before, context_after, block_path,
              question, status, answer, answered_at, created_at) on public.questions to anon;
grant select (id, user_id, lesson_id, lesson_version, quote, context_before, context_after, block_path,
              question, status, answer, answered_at, created_at) on public.questions to authenticated;
-- Insert μόνο στα πεδία που γεμίζει ο χρήστης· status/answer/user_id μένουν στα defaults.
grant insert (lesson_id, lesson_version, quote, context_before, context_after, block_path, question)
  on public.questions to authenticated;

-- Όριο ρυθμού (spam): έως 5 αναπάντητες και 20 ερωτήσεις ανά 24 ώρες ανά χρήστη.
create or replace function public.questions_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.questions where user_id = new.user_id and status = 'pending') >= 5 then
    raise exception 'Έχεις ήδη 5 ερωτήσεις που περιμένουν απάντηση.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.questions where user_id = new.user_id and created_at > now() - interval '24 hours') >= 20 then
    raise exception 'Έφτασες το όριο 20 ερωτήσεων ανά 24 ώρες.' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists questions_rate_limit_trg on public.questions;
create trigger questions_rate_limit_trg before insert on public.questions
  for each row execute function public.questions_rate_limit();
