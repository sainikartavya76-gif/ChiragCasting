-- Chirag Casting - Supabase PostgreSQL & Storage Schema
-- Run this once in Supabase SQL Editor: https://supabase.com/dashboard

create extension if not exists "pgcrypto";

-- 1. Products Table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Pulleys & Flywheels',
  material text not null default 'Cast Iron (CI)',
  description text not null default '',
  image_url text not null,
  specs text default '',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Enquiries Table
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null,
  product_interest text,
  message text not null,
  drawing_url text,
  status text not null default 'new' check (status in ('new', 'quoted', 'closed')),
  created_at timestamptz not null default now()
);

-- 3. Least-Privilege Grants + Row Level Security
grant usage on schema public to anon, authenticated;
grant select on table public.products to anon, authenticated;
grant insert, update, delete on table public.products to authenticated;
grant insert on table public.enquiries to anon, authenticated;
grant select, update on table public.enquiries to authenticated;

alter table public.products enable row level security;
alter table public.enquiries enable row level security;

-- Public can view active products; only whitelisted owner emails can view/manage all
create policy "Public read active products"
  on public.products for select
  using (
    is_active = true
    or lower(coalesce(auth.jwt() ->> 'email', '')) in ('chiragcastingg@gmail.com', 'chiragcasting@yahoo.com')
  );

create policy "Admin insert products"
  on public.products for insert
  to authenticated
  with check (
    lower(coalesce(auth.jwt() ->> 'email', '')) in ('chiragcastingg@gmail.com', 'chiragcasting@yahoo.com')
  );

create policy "Admin update products"
  on public.products for update
  to authenticated
  using (
    lower(coalesce(auth.jwt() ->> 'email', '')) in ('chiragcastingg@gmail.com', 'chiragcasting@yahoo.com')
  )
  with check (
    lower(coalesce(auth.jwt() ->> 'email', '')) in ('chiragcastingg@gmail.com', 'chiragcasting@yahoo.com')
  );

create policy "Admin delete products"
  on public.products for delete
  to authenticated
  using (
    lower(coalesce(auth.jwt() ->> 'email', '')) in ('chiragcastingg@gmail.com', 'chiragcasting@yahoo.com')
  );

-- Anyone can submit an enquiry; only whitelisted owner emails can read/update
create policy "Public insert enquiries"
  on public.enquiries for insert
  with check (true);

create policy "Admin read enquiries"
  on public.enquiries for select
  to authenticated
  using (
    lower(coalesce(auth.jwt() ->> 'email', '')) in ('chiragcastingg@gmail.com', 'chiragcasting@yahoo.com')
  );

create policy "Admin update enquiries"
  on public.enquiries for update
  to authenticated
  using (
    lower(coalesce(auth.jwt() ->> 'email', '')) in ('chiragcastingg@gmail.com', 'chiragcasting@yahoo.com')
  )
  with check (
    lower(coalesce(auth.jwt() ->> 'email', '')) in ('chiragcastingg@gmail.com', 'chiragcasting@yahoo.com')
  );

-- 4. Storage Buckets (Product Photos & Customer Drawing Uploads)
insert into storage.buckets (id, name, public)
values
  ('product-images', 'product-images', true),
  ('enquiry-drawings', 'enquiry-drawings', true)
on conflict (id) do nothing;

create policy "Public read product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "Admin upload product images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and lower(coalesce(auth.jwt() ->> 'email', '')) in ('chiragcastingg@gmail.com', 'chiragcasting@yahoo.com')
  );

create policy "Admin delete product images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'product-images'
    and lower(coalesce(auth.jwt() ->> 'email', '')) in ('chiragcastingg@gmail.com', 'chiragcasting@yahoo.com')
  );

create policy "Public upload enquiry drawings"
  on storage.objects for insert
  with check (bucket_id = 'enquiry-drawings');

create policy "Public read enquiry drawings"
  on storage.objects for select
  using (bucket_id = 'enquiry-drawings');
