-- NovelAI Archive — database schema
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → New query).
-- The script is idempotent; re-running it is safe.
--
-- Access model
-- ------------
-- Sign-in is Google OAuth, which means *anyone* can obtain an authenticated
-- session. Authentication therefore does NOT imply access. A separate
-- `profiles.is_member` flag is the real gate, set only by redeeming a valid
-- invite code through `redeem_invite()`. Every RLS policy below checks
-- membership, never bare `auth.role() = 'authenticated'`.
--
-- Among members: public-read, owner-only-write.

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  email        text default '',
  avatar_url   text default '',
  is_member    boolean not null default false,
  invited_with text,
  joined_at    timestamptz,
  created_at   timestamptz not null default now()
);

-- Backfill columns if an earlier version of this schema was applied.
alter table public.profiles add column if not exists email        text default '';
alter table public.profiles add column if not exists avatar_url   text default '';
alter table public.profiles add column if not exists is_member    boolean not null default false;
alter table public.profiles add column if not exists invited_with text;
alter table public.profiles add column if not exists joined_at    timestamptz;

-- A profile row is created for every sign-in, member or not. It carries no
-- access by itself — `is_member` does.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, email, avatar_url)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data->>'full_name', ''),
      nullif(new.raw_user_meta_data->>'name', ''),
      split_part(coalesce(new.email, ''), '@', 1),
      'member'
    ),
    coalesce(new.email, ''),
    coalesce(
      nullif(new.raw_user_meta_data->>'avatar_url', ''),
      nullif(new.raw_user_meta_data->>'picture', ''),
      ''
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Membership check
--
-- SECURITY DEFINER on purpose: this runs inside the RLS policy for `profiles`,
-- so it must bypass RLS or it would recurse infinitely.
-- ---------------------------------------------------------------------------
create or replace function public.is_member()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
     where id = auth.uid() and is_member
  );
$$;

revoke all on function public.is_member() from public;
grant execute on function public.is_member() to authenticated;

-- ---------------------------------------------------------------------------
-- Invite codes
-- ---------------------------------------------------------------------------
create table if not exists public.invite_codes (
  code       text primary key,
  label      text default '',
  max_uses   int,                      -- null = unlimited
  uses       int not null default 0,
  expires_at timestamptz,              -- null = never
  active     boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Redeems a code for the current user. SECURITY DEFINER because members must
-- not be able to write `is_member` directly (see the column grants below).
create or replace function public.redeem_invite(p_code text)
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  v_uid  uuid := auth.uid();
  v_code public.invite_codes%rowtype;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'Not signed in.');
  end if;

  if exists (select 1 from public.profiles where id = v_uid and is_member) then
    return jsonb_build_object('ok', true, 'error', null);
  end if;

  select * into v_code
    from public.invite_codes
   where upper(btrim(code)) = upper(btrim(p_code))
     and active
   for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'That code isn''t valid.');
  end if;

  if v_code.expires_at is not null and v_code.expires_at < now() then
    return jsonb_build_object('ok', false, 'error', 'That code has expired.');
  end if;

  if v_code.max_uses is not null and v_code.uses >= v_code.max_uses then
    return jsonb_build_object('ok', false, 'error', 'That code has already been used.');
  end if;

  update public.invite_codes
     set uses = uses + 1
   where code = v_code.code;

  update public.profiles
     set is_member    = true,
         invited_with = v_code.code,
         joined_at    = now()
   where id = v_uid;

  return jsonb_build_object('ok', true, 'error', null);
end;
$$;

revoke all on function public.redeem_invite(text) from public;
grant execute on function public.redeem_invite(text) to authenticated;

-- Mints a single-use code. Members only.
create or replace function public.create_invite(p_label text default '')
returns text
language plpgsql
security definer set search_path = public
as $$
declare
  v_code text;
begin
  if not public.is_member() then
    raise exception 'Only members can create invites.';
  end if;

  -- 12 chars from an unambiguous alphabet (no O/0/I/1), grouped for reading.
  select string_agg(
           substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
                  (floor(random() * 32) + 1)::int, 1), '')
    into v_code
    from generate_series(1, 12);

  v_code := substr(v_code,1,4) || '-' || substr(v_code,5,4) || '-' || substr(v_code,9,4);

  insert into public.invite_codes (code, label, max_uses, created_by)
  values (v_code, coalesce(p_label, ''), 1, auth.uid());

  return v_code;
end;
$$;

revoke all on function public.create_invite(text) from public;
grant execute on function public.create_invite(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Generations
-- ---------------------------------------------------------------------------
create table if not exists public.generations (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  storage_path  text not null,
  content_hash  text not null,              -- SHA-256 of the file, for dedupe
  prompt        text default '',
  char_prompts  text[] default '{}',
  negative      text default '',
  model         text default '',
  sampler       text default '',
  steps         int,
  guidance      numeric,
  scheduler     text default '',
  seed          bigint,
  width         int,
  height        int,
  tags          text[] default '{}',
  favorite      boolean not null default false,
  taken_at      timestamptz not null,       -- from file.lastModified (drives the Y/M/D tree)
  created_at    timestamptz not null default now()
);

-- Dedupe is per-user: the same file can't be imported twice by one member.
create unique index if not exists generations_user_hash_uidx
  on public.generations (user_id, content_hash);

create index if not exists generations_user_taken_idx on public.generations (user_id, taken_at desc);
create index if not exists generations_user_fav_idx   on public.generations (user_id) where favorite;

-- Full-text search across prompt + character prompts + tags + model.
--
-- Drop the column before (re)defining the function: while a generated column
-- depends on it, Postgres refuses to replace the function.
alter table public.generations drop column if exists search;

-- `array_to_string` is STABLE rather than IMMUTABLE (for some element types its
-- output depends on runtime settings like TimeZone), and a generated column
-- requires an immutable expression. For text[] with a literal separator the
-- result *is* deterministic, so we wrap the concatenation in an immutable
-- function. Keep this function text[]-only — widening it to anyarray would make
-- the IMMUTABLE marking a lie and could corrupt the index.
create or replace function public.generations_search_text(
  prompt text,
  char_prompts text[],
  tags text[],
  model text
) returns text
language sql
immutable
parallel safe
as $$
  select coalesce(prompt, '') || ' ' ||
         coalesce(array_to_string(char_prompts, ' '), '') || ' ' ||
         coalesce(array_to_string(tags, ' '), '') || ' ' ||
         coalesce(model, '');
$$;

alter table public.generations add column search tsvector
  generated always as (
    to_tsvector(
      'simple'::regconfig,
      public.generations_search_text(prompt, char_prompts, tags, model)
    )
  ) stored;
create index if not exists generations_search_idx on public.generations using gin (search);

-- Realtime: broadcast row changes on `generations` so every connected member's
-- view stays live. RLS still applies to the stream — a subscriber is only sent
-- rows its `select` policy (is_member) allows, matching the initial page load.
--
-- REPLICA IDENTITY FULL makes DELETE/UPDATE events carry the full old row (the
-- default sends only the primary key), which is what lets Realtime evaluate RLS
-- against a deleted row before deciding whether to forward the event.
alter table public.generations replica identity full;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = 'generations'
     )
  then
    alter publication supabase_realtime add table public.generations;
  end if;
end $$;

-- Per-day counts for the sidebar tree.
create or replace view public.generation_days as
select user_id,
       date_trunc('day', taken_at)::date as day,
       count(*) as n
from public.generations
group by user_id, date_trunc('day', taken_at)::date;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.generations  enable row level security;
alter table public.profiles     enable row level security;
alter table public.invite_codes enable row level security;

-- Generations: members read everything, owners write their own.
drop policy if exists "members can read all" on public.generations;
create policy "members can read all" on public.generations
  for select using (public.is_member());

drop policy if exists "own rows: insert" on public.generations;
create policy "own rows: insert" on public.generations
  for insert with check (auth.uid() = user_id and public.is_member());

drop policy if exists "own rows: update" on public.generations;
create policy "own rows: update" on public.generations
  for update using (auth.uid() = user_id and public.is_member())
             with check (auth.uid() = user_id and public.is_member());

drop policy if exists "own rows: delete" on public.generations;
create policy "own rows: delete" on public.generations
  for delete using (auth.uid() = user_id and public.is_member());

-- Profiles: a signed-in non-member can still read their own row (that's how the
-- app knows to show the invite screen); members can read everyone.
drop policy if exists "members can read profiles" on public.profiles;
create policy "members can read profiles" on public.profiles
  for select using (id = auth.uid() or public.is_member());

drop policy if exists "own profile: update" on public.profiles;
create policy "own profile: update" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Column privileges are what stop a member from granting themselves membership:
-- the row-level policy above permits self-update, but only display_name is
-- writable. `is_member` moves solely through redeem_invite().
revoke update on public.profiles from authenticated;
grant update (display_name) on public.profiles to authenticated;

-- Invite codes: members may see the ones they created. Redemption happens
-- through the SECURITY DEFINER function, so no select policy is needed for it —
-- and codes are never readable by the person trying to guess one.
drop policy if exists "own invites: read" on public.invite_codes;
create policy "own invites: read" on public.invite_codes
  for select using (created_by = auth.uid() and public.is_member());

-- No insert/update/delete policies: codes are minted only via create_invite().

-- ---------------------------------------------------------------------------
-- Storage: private bucket 'generations', files at "{user_id}/{generation_id}.{ext}"
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('generations', 'generations', false)
on conflict (id) do nothing;

drop policy if exists "members can read files" on storage.objects;
create policy "members can read files" on storage.objects
  for select using (bucket_id = 'generations' and public.is_member());

drop policy if exists "own files: write" on storage.objects;
create policy "own files: write" on storage.objects
  for insert with check (
    bucket_id = 'generations'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.is_member()
  );

drop policy if exists "own files: delete" on storage.objects;
create policy "own files: delete" on storage.objects
  for delete using (
    bucket_id = 'generations'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.is_member()
  );

-- ---------------------------------------------------------------------------
-- Bootstrap
--
-- The first member has nobody to invite them, so seed one code here. CHANGE
-- THIS VALUE before running, and it is single-use — after you redeem it, mint
-- further invites from the app (sidebar → your name → Invite someone).
-- ---------------------------------------------------------------------------
insert into public.invite_codes (code, label, max_uses)
values ('CHANGE-ME-0001', 'bootstrap', 1)
on conflict (code) do nothing;
