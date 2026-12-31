-- PROJECT AAZHI — Supabase PostgreSQL Schema
-- Run this script in your Supabase Dashboard -> SQL Editor

create extension if not exists "pgcrypto";

-- 1. Products Catalog
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  sku text unique not null,
  name text not null,
  subtitle text,
  description text,
  category text not null,
  sub_category text,
  collection text,
  price numeric(10, 2) not null check (price >= 0),
  original_price numeric(10, 2),
  metal text,
  purity text,
  stone text,
  weight text,
  dimensions text,
  occasion text,
  style text,
  badge text,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  in_stock boolean generated always as (stock_quantity > 0) stored,
  primary_image text,
  secondary_image text,
  gallery jsonb not null default '[]'::jsonb,
  variants jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address jsonb not null,
  subtotal numeric(10, 2) not null,
  discount numeric(10, 2) not null default 0,
  shipping_fee numeric(10, 2) not null default 0,
  total numeric(10, 2) not null,
  coupon_code text,
  payment_method text not null default 'UPI',
  payment_status text not null default 'pending',
  razorpay_order_id text,
  razorpay_payment_id text,
  order_status text not null default 'Placed',
  tracking_number text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  sku text,
  variant jsonb default '{}'::jsonb,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null
);

-- 4. Wishlist Items
create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

-- 5. Newsletter & Virtual Mirror Waitlist
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  source text not null default 'footer',
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Public can browse products
create policy "Public read products"
  on public.products for select
  using (true);

-- Authenticated users can manage their own wishlist
create policy "Users manage own wishlist"
  on public.wishlist_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Authenticated users can read their own orders
create policy "Users read own orders"
  on public.orders for select
  using (auth.uid() = user_id);

create policy "Users read own order items"
  on public.order_items for select
  using (exists (
    select 1 from public.orders o
    where o.id = order_items.order_id and o.user_id = auth.uid()
  ));

-- Anyone can join the newsletter / waitlist (insert only)
create policy "Public insert newsletter"
  on public.newsletter_subscribers for insert
  with check (true);
