-- AAZHI — Supabase PostgreSQL Schema
-- Run this script in your Supabase Dashboard -> SQL Editor (safe to re-run)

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

-- 5. Newsletter Subscribers
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  source text not null default 'join_the_circle',
  created_at timestamptz not null default now()
);

-- 6. Coupons / Discounts (Admin-managed)
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  type text not null default 'percent' check (type in ('percent', 'flat')),
  value numeric(10, 2) not null check (value > 0),
  min_order numeric(10, 2) not null default 0 check (min_order >= 0),
  expiry date,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 7. Top-bar Announcements (Admin-managed)
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 8. Public Storage Bucket for Product Photography
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Enable Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.coupons enable row level security;
alter table public.announcements enable row level security;

-- Public can browse products
drop policy if exists "Public read products" on public.products;
create policy "Public read products"
  on public.products for select
  using (true);

-- Public can read active coupons & announcements
drop policy if exists "Public read active coupons" on public.coupons;
create policy "Public read active coupons"
  on public.coupons for select
  using (active = true);

drop policy if exists "Public read active announcements" on public.announcements;
create policy "Public read active announcements"
  on public.announcements for select
  using (active = true);

-- Authenticated users can manage their own wishlist
drop policy if exists "Users manage own wishlist" on public.wishlist_items;
create policy "Users manage own wishlist"
  on public.wishlist_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Orders: atomic RPC for both guests and signed-in customers
-- Forces auth.uid(), payment_status='pending', order_status='Placed',
-- locks stock rows (FOR UPDATE), and recomputes prices/discounts from DB
-- whenever product_id / coupon_code exist in public.products / public.coupons.
-- Seed all SKUs into public.products before turning on Live Razorpay payments.
drop policy if exists "Customers place orders" on public.orders;
drop policy if exists "Customers insert order items" on public.order_items;

create or replace function public.create_store_order(
  p_order jsonb,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_order_number text;
  v_item jsonb;
  v_product_id uuid;
  v_qty integer;
  v_current_stock integer;
  v_product_name text;
  v_db_price numeric(10, 2);
  v_unit_price numeric(10, 2);
  v_subtotal numeric(10, 2) := 0;
  v_discount numeric(10, 2) := 0;
  v_shipping_fee numeric(10, 2) := 0;
  v_total numeric(10, 2) := 0;
  v_coupon_code text;
  v_coupon record;
begin
  if auth.uid() is null then
    raise exception 'Please sign in to place an order.';
  end if;

  if jsonb_typeof(coalesce(p_items, '[]'::jsonb)) <> 'array'
     or jsonb_array_length(coalesce(p_items, '[]'::jsonb)) = 0 then
    raise exception 'Order must contain at least one item.';
  end if;

  v_order_number := coalesce(
    nullif(p_order ->> 'order_number', ''),
    'AAZ-' || floor(10000 + random() * 90000)::text
  );
  v_coupon_code := upper(nullif(trim(coalesce(p_order ->> 'coupon_code', '')), ''));
  v_shipping_fee := greatest(0, coalesce((p_order ->> 'shipping_fee')::numeric, 0));

  insert into public.orders (
    order_number,
    user_id,
    customer_name,
    customer_email,
    customer_phone,
    shipping_address,
    subtotal,
    discount,
    shipping_fee,
    total,
    coupon_code,
    payment_method,
    payment_status,
    order_status,
    tracking_number
  ) values (
    v_order_number,
    auth.uid(),
    coalesce(p_order ->> 'customer_name', ''),
    coalesce(nullif(auth.jwt() ->> 'email', ''), p_order ->> 'customer_email', ''),
    coalesce(p_order ->> 'customer_phone', ''),
    coalesce(p_order -> 'shipping_address', '{}'::jsonb),
    0,
    0,
    v_shipping_fee,
    0,
    v_coupon_code,
    coalesce(p_order ->> 'payment_method', 'UPI'),
    'pending',
    'Placed',
    null
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_product_id := nullif(v_item ->> 'product_id', '')::uuid;
    v_qty := greatest(1, coalesce((v_item ->> 'quantity')::integer, 1));
    v_product_name := coalesce(v_item ->> 'product_name', 'Aazhi Piece');
    v_unit_price := greatest(0, coalesce((v_item ->> 'unit_price')::numeric, 0));

    -- Lock product row, validate stock, decrement atomically, and use DB price
    if v_product_id is not null then
      select stock_quantity, name, price
        into v_current_stock, v_product_name, v_db_price
        from public.products
        where id = v_product_id
        for update;

      if found then
        if v_current_stock < v_qty then
          raise exception 'Only % left in stock for %.', v_current_stock, v_product_name;
        end if;

        v_unit_price := v_db_price;

        update public.products
           set stock_quantity = stock_quantity - v_qty,
               updated_at = now()
         where id = v_product_id;
      end if;
    end if;

    v_subtotal := v_subtotal + (v_unit_price * v_qty);

    insert into public.order_items (
      order_id,
      product_id,
      product_name,
      sku,
      variant,
      quantity,
      unit_price
    ) values (
      v_order_id,
      v_product_id,
      v_product_name,
      nullif(v_item ->> 'sku', ''),
      coalesce(v_item -> 'variant', '{}'::jsonb),
      v_qty,
      v_unit_price
    );
  end loop;

  -- Re-validate coupon strictly on the server
  if v_coupon_code is not null then
    select *
      into v_coupon
      from public.coupons
      where code = v_coupon_code
        and active = true
        and (expiry is null or expiry >= current_date);

    if found and v_subtotal >= coalesce(v_coupon.min_order, 0) then
      if v_coupon.type = 'percent' then
        v_discount := round(v_subtotal * (v_coupon.value / 100.0));
      else
        v_discount := least(v_subtotal, v_coupon.value);
      end if;
    end if;
  end if;

  v_total := greatest(0, v_subtotal - v_discount + v_shipping_fee);

  update public.orders
     set subtotal = v_subtotal,
         discount = v_discount,
         total = v_total
   where id = v_order_id;

  return jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'discount', v_discount,
    'total', v_total
  );
end;
$$;

revoke execute on function public.create_store_order(jsonb, jsonb) from anon, public;
grant execute on function public.create_store_order(jsonb, jsonb) to authenticated;

-- Authenticated users can read their own orders
drop policy if exists "Users read own orders" on public.orders;
create policy "Users read own orders"
  on public.orders for select
  using (auth.uid() = user_id);

drop policy if exists "Users read own order items" on public.order_items;
create policy "Users read own order items"
  on public.order_items for select
  using (exists (
    select 1 from public.orders o
    where o.id = order_items.order_id and o.user_id = auth.uid()
  ));

-- Anyone can join the newsletter (insert only)
drop policy if exists "Public insert newsletter" on public.newsletter_subscribers;
create policy "Public insert newsletter"
  on public.newsletter_subscribers for insert
  with check (true);
