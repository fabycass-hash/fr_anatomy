create table public.progress (
 id uuid primary key references auth.users on delete cascade,
 state jsonb not null check(jsonb_typeof(state)='object')
);
alter table public.progress enable row level security;
revoke all on public.progress from public, anon, authenticated;
grant select,insert,update,delete on public.progress to authenticated;
create policy own_progress on public.progress for all to authenticated
using ((select auth.uid())=id) with check ((select auth.uid())=id);
