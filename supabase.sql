-- Run once in your Supabase project's SQL Editor.
create table public.training (
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null check (jsonb_typeof(payload) = 'object'),
 revision integer not null check (revision > 0)
);
alter table public.training enable row level security;
revoke all on public.training from anon, authenticated;
grant select,insert,update on public.training to authenticated;
create policy "Only my training" on public.training for all to authenticated
 using ((select auth.uid()) = user_id)
 with check ((select auth.uid()) = user_id);
