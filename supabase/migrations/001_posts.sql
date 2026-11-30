-- Blog posts + images for Rana's portfolio.
-- Public visitors can read published posts. Only emails listed in app_admins can write.

create table if not exists public.app_admins (
  email text primary key
);
alter table public.app_admins enable row level security;
-- No policies on app_admins: only the database owner / service role can read or change it.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.app_admins a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title_en text not null default '',
  title_fr text not null default '',
  excerpt_en text not null default '',
  excerpt_fr text not null default '',
  body_en text not null default '',
  body_fr text not null default '',
  cover_url text,
  tags text[] not null default '{}',
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_published_idx on public.posts (published, published_at desc);

alter table public.posts enable row level security;

drop policy if exists "Published posts are public" on public.posts;
create policy "Published posts are public" on public.posts
  for select using (published = true or (select public.is_admin()));

drop policy if exists "Admins insert posts" on public.posts;
create policy "Admins insert posts" on public.posts
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists "Admins update posts" on public.posts;
create policy "Admins update posts" on public.posts
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Admins delete posts" on public.posts;
create policy "Admins delete posts" on public.posts
  for delete to authenticated using ((select public.is_admin()));

-- Image bucket: public read, admin-only write.
insert into storage.buckets (id, name, public)
values ('blog', 'blog', true)
on conflict (id) do update set public = true;

drop policy if exists "Admins upload blog images" on storage.objects;
create policy "Admins upload blog images" on storage.objects
  for insert to authenticated with check (bucket_id = 'blog' and (select public.is_admin()));

drop policy if exists "Admins update blog images" on storage.objects;
create policy "Admins update blog images" on storage.objects
  for update to authenticated using (bucket_id = 'blog' and (select public.is_admin()));

drop policy if exists "Admins delete blog images" on storage.objects;
create policy "Admins delete blog images" on storage.objects
  for delete to authenticated using (bucket_id = 'blog' and (select public.is_admin()));

-- After running this, add yourself as admin (replace the address):
-- insert into public.app_admins (email) values ('you@example.com');
