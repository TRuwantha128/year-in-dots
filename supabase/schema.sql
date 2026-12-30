-- Run once in Supabase > SQL Editor. Safe to run again.
create table if not exists public.profiles (
  id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$'),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 6000),
  photo bigint check (photo > 0),          -- version stamp of the photo, empty when there is none
  hidden boolean not null default false,   -- the site owner sets this to take a profile down
  updated_at timestamptz not null default now()
);
alter table public.profiles add column if not exists account_name text;      -- both filled in by the database
alter table public.profiles add column if not exists account_provider text;  -- from the real sign-in, never by the page
create index if not exists profiles_recent on public.profiles (updated_at desc);

create or replace function public.touch_profile() returns trigger language plpgsql security definer set search_path = '' as
$$ begin
  new.updated_at := now();
  new.account_name := null; new.account_provider := null;
  select left(coalesce(i.identity_data->>'name', i.identity_data->>'full_name', i.identity_data->>'user_name'), 80), i.provider
    into new.account_name, new.account_provider
    from auth.identities i where i.user_id = new.id
    order by (i.provider = 'linkedin_oidc') desc, i.last_sign_in_at desc nulls last limit 1;
  return new;
end $$;
revoke all on function public.touch_profile() from public, anon, authenticated;
drop trigger if exists touch_profile on public.profiles;
create trigger touch_profile before insert or update on public.profiles for each row execute function public.touch_profile();

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant insert (id, handle, data, photo), update (id, handle, data, photo), delete on public.profiles to authenticated;

drop policy if exists "read shared" on public.profiles;
drop policy if exists "add own" on public.profiles;
drop policy if exists "change own" on public.profiles;
drop policy if exists "remove own" on public.profiles;
create policy "read shared" on public.profiles for select using (not hidden or id = (select auth.uid()));
create policy "add own" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "change own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- a profile that was taken down cannot be deleted and posted again
create policy "remove own" on public.profiles for delete to authenticated using (id = (select auth.uid()) and not hidden);

-- lets a signed-in person erase their account and, with it, their profile
create or replace function public.delete_me() returns void language sql security definer set search_path = '' as
$$ delete from auth.users where id = auth.uid() $$;
revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;

-- photos: one JPEG per person, named after their id
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 1048576, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 1048576, allowed_mime_types = array['image/jpeg'];
drop policy if exists "own photo" on storage.objects;
create policy "own photo" on storage.objects for all to authenticated
  using (bucket_id = 'photos' and name = (select auth.uid())::text || '.jpg')
  with check (bucket_id = 'photos' and name = (select auth.uid())::text || '.jpg');
