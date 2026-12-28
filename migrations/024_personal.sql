-- Apply after supabase.sql and migration23.sql in a staging project first.
begin;
alter table public.progress add column revision bigint not null default 1,
 add column changed_at timestamptz not null default now();
create function public.bump_progress_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
 new.revision := old.revision + 1;
 new.changed_at := clock_timestamp();
 return new;
end $$;
create trigger progress_revision before update on public.progress
 for each row execute function public.bump_progress_revision();
revoke insert,update on public.progress from authenticated;
grant insert(id,state),update(id,state) on public.progress to authenticated;

-- Store only receipts verified by backend services. No write policy for clients.
create table public.store_access (
 owner_id uuid not null references auth.users(id) on delete cascade,
 provider text not null check(provider in ('apple','google','internal')),
 subscription_ref text not null,
 product text not null,
 valid_until timestamptz,
 revoked_at timestamptz,
 primary key(provider,subscription_ref)
);
create index access_by_owner on public.store_access(owner_id,product);
alter table public.store_access enable row level security;
alter table public.store_access force row level security;
revoke all on public.store_access from public,anon,authenticated;
grant select(owner_id,product,valid_until,revoked_at) on public.store_access to authenticated;
create policy my_access on public.store_access for select to authenticated
 using ((select auth.uid())=owner_id);
commit;
