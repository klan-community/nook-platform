-- Run this once in Supabase SQL Editor for username login and live dashboard data.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[A-Za-z0-9_]{3,30}$'),
  email text not null,
  display_name text,
  account_type text not null default 'store_owner',
  plan text not null default 'paid',
  payment_status text not null default 'paid',
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create or replace function public.create_profile_for_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, email, display_name, account_type, plan, payment_status)
  values (new.id, coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)), new.email,
          coalesce(new.raw_user_meta_data->>'full_name', new.email), 'store_owner', 'paid', 'paid')
  on conflict (id) do update set email = excluded.email;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.create_profile_for_user();

-- Only returns the email needed by the login endpoint; profile rows remain private.
create or replace function public.get_email_for_username(candidate text)
returns text language sql security definer set search_path = public as $$
  select email from public.profiles where username = candidate limit 1;
$$;
revoke all on function public.get_email_for_username(text) from public;
grant execute on function public.get_email_for_username(text) to anon, authenticated;

create table if not exists public.storefronts (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null, slug text not null unique, template text not null default 'gazu', description text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(), storefront_id uuid not null references public.storefronts(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade, name text not null, slug text not null,
  description text, price numeric(12,2) not null default 0, image_url text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(storefront_id, slug)
);
alter table public.storefronts enable row level security; alter table public.products enable row level security;
create policy "owners manage storefronts" on public.storefronts for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "owners manage products" on public.products for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
