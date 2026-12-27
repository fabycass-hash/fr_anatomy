-- Optional after supabase.sql. Review legacy rows before validation.
begin;
alter table public.progress force row level security;
alter table public.progress add constraint student_state_v23 check (
  octet_length(state::text) <= 2000000
  and not (state ?| array['roles','premium','entitlements','password','access_token','refresh_token'])
) not valid;
commit;
-- Validate separately after a reviewed migration of existing rows.
-- alter table public.progress validate constraint student_state_v23;
