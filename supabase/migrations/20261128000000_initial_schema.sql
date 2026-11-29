create extension if not exists pgcrypto with schema extensions;

create or replace function public.is_owner()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'owner', false);
$$;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null default '',
  description text not null default '',
  maker_story text not null default '',
  price numeric(10, 2) not null default 0 check (price >= 0),
  image_url text,
  in_stock boolean not null default true,
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.treks (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  distance text not null default '',
  duration text not null default '',
  description text not null default '',
  difficulty text not null default '',
  best_season text not null default '',
  carry_list text[] not null default '{}',
  safety_notes text not null default '',
  checkpoints jsonb not null default '[]'::jsonb,
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  summary text not null default '',
  description text not null default '',
  price numeric(10, 2) not null default 0 check (price >= 0),
  is_featured boolean not null default false,
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  media_url text,
  media_type text check (media_type in ('image', 'video', 'youtube', 'vimeo')),
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  alt_text text not null default '',
  url text not null,
  storage_path text,
  media_type text not null check (media_type in ('image', 'video')),
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  preferred_date date not null,
  group_size integer not null check (group_size between 1 and 30),
  package_name text not null,
  message text not null default '',
  status text not null default 'new' check (status in ('new', 'replied', 'booked')),
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  hero_headline text not null default 'Wei Kyllang by day. Stars by night.',
  whatsapp_number text not null default '',
  contact_phone text not null default '',
  contact_email text not null default '',
  contact_address text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.enquiry_rate_limits (
  key_hash text primary key,
  request_count integer not null default 0,
  window_started_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
  for each row execute function public.set_updated_at();
drop trigger if exists treks_set_updated_at on public.treks;
create trigger treks_set_updated_at before update on public.treks
  for each row execute function public.set_updated_at();
drop trigger if exists packages_set_updated_at on public.packages;
create trigger packages_set_updated_at before update on public.packages
  for each row execute function public.set_updated_at();
drop trigger if exists experiences_set_updated_at on public.experiences;
create trigger experiences_set_updated_at before update on public.experiences
  for each row execute function public.set_updated_at();
drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

alter table public.products enable row level security;
alter table public.treks enable row level security;
alter table public.packages enable row level security;
alter table public.experiences enable row level security;
alter table public.media enable row level security;
alter table public.enquiries enable row level security;
alter table public.site_settings enable row level security;
alter table public.enquiry_rate_limits enable row level security;
revoke all on public.enquiry_rate_limits from public, anon, authenticated;
grant all on public.enquiry_rate_limits to service_role;

drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products"
  on public.products for select to anon, authenticated
  using (is_published = true);
drop policy if exists "Owner can manage products" on public.products;
create policy "Owner can manage products"
  on public.products for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

drop policy if exists "Public can read published treks" on public.treks;
create policy "Public can read published treks"
  on public.treks for select to anon, authenticated
  using (is_published = true);
drop policy if exists "Owner can manage treks" on public.treks;
create policy "Owner can manage treks"
  on public.treks for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

drop policy if exists "Public can read published packages" on public.packages;
create policy "Public can read published packages"
  on public.packages for select to anon, authenticated
  using (is_published = true);
drop policy if exists "Owner can manage packages" on public.packages;
create policy "Owner can manage packages"
  on public.packages for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

drop policy if exists "Public can read published experiences" on public.experiences;
create policy "Public can read published experiences"
  on public.experiences for select to anon, authenticated
  using (is_published = true);
drop policy if exists "Owner can manage experiences" on public.experiences;
create policy "Owner can manage experiences"
  on public.experiences for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

drop policy if exists "Public can read published media" on public.media;
create policy "Public can read published media"
  on public.media for select to anon, authenticated
  using (is_published = true);
drop policy if exists "Owner can manage media" on public.media;
create policy "Owner can manage media"
  on public.media for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

drop policy if exists "Owner can read enquiries" on public.enquiries;
create policy "Owner can read enquiries"
  on public.enquiries for select to authenticated
  using (public.is_owner());
drop policy if exists "Owner can update enquiries" on public.enquiries;
create policy "Owner can update enquiries"
  on public.enquiries for update to authenticated
  using (public.is_owner()) with check (public.is_owner());

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select to anon, authenticated
  using (true);
drop policy if exists "Owner can update site settings" on public.site_settings;
create policy "Owner can update site settings"
  on public.site_settings for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

create or replace function public.consume_enquiry_rate_limit(
  p_key_hash text,
  p_window_seconds integer,
  p_max_requests integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_count integer;
begin
  insert into public.enquiry_rate_limits as current_limit
    (key_hash, request_count, window_started_at)
  values (p_key_hash, 1, now())
  on conflict (key_hash) do update
    set request_count = case
          when now() >= current_limit.window_started_at
            + make_interval(secs => p_window_seconds)
          then 1
          else current_limit.request_count + 1
        end,
        window_started_at = case
          when now() >= current_limit.window_started_at
            + make_interval(secs => p_window_seconds)
          then now()
          else current_limit.window_started_at
        end
  returning request_count into current_count;

  return current_count <= p_max_requests;
end;
$$;

revoke all on function public.consume_enquiry_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_enquiry_rate_limit(text, integer, integer) to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cooperative-media',
  'cooperative-media',
  true,
  26214400,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view cooperative media" on storage.objects;
create policy "Public can view cooperative media"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'cooperative-media');
drop policy if exists "Owner can upload cooperative media" on storage.objects;
create policy "Owner can upload cooperative media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'cooperative-media' and public.is_owner());
drop policy if exists "Owner can update cooperative media" on storage.objects;
create policy "Owner can update cooperative media"
  on storage.objects for update to authenticated
  using (bucket_id = 'cooperative-media' and public.is_owner())
  with check (bucket_id = 'cooperative-media' and public.is_owner());
drop policy if exists "Owner can delete cooperative media" on storage.objects;
create policy "Owner can delete cooperative media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'cooperative-media' and public.is_owner());
