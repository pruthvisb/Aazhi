-- AAZHI — Admin Role-Based Security Policies (Run AFTER schema.sql in Supabase SQL Editor)
-- Replace 'aazhi.in.contact@gmail.com' with your exact authorized admin email if different.

create or replace function public.is_aazhi_admin()
returns boolean
language sql
stable
as $$
  select (
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'aazhi.in.contact@gmail.com'
    or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
  );
$$;

-- Only admin can insert/update/delete products
drop policy if exists "Admin manage products" on public.products;
create policy "Admin manage products"
  on public.products for all
  using (public.is_aazhi_admin())
  with check (public.is_aazhi_admin());

-- Admin can read & update all customer orders
drop policy if exists "Admin manage orders" on public.orders;
create policy "Admin manage orders"
  on public.orders for all
  using (public.is_aazhi_admin())
  with check (public.is_aazhi_admin());

drop policy if exists "Admin read order items" on public.order_items;
create policy "Admin read order items"
  on public.order_items for select
  using (public.is_aazhi_admin());

-- Admin can read newsletter subscribers
drop policy if exists "Admin read newsletter" on public.newsletter_subscribers;
create policy "Admin read newsletter"
  on public.newsletter_subscribers for select
  using (public.is_aazhi_admin());

-- Admin can manage coupons & announcements
drop policy if exists "Admin manage coupons" on public.coupons;
create policy "Admin manage coupons"
  on public.coupons for all
  using (public.is_aazhi_admin())
  with check (public.is_aazhi_admin());

drop policy if exists "Admin manage announcements" on public.announcements;
create policy "Admin manage announcements"
  on public.announcements for all
  using (public.is_aazhi_admin())
  with check (public.is_aazhi_admin());

-- Supabase Storage: public read for product images, admin-only upload/edit/delete
drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "Admin upload product images" on storage.objects;
create policy "Admin upload product images"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_aazhi_admin());

drop policy if exists "Admin update product images" on storage.objects;
create policy "Admin update product images"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_aazhi_admin())
  with check (bucket_id = 'product-images' and public.is_aazhi_admin());

drop policy if exists "Admin delete product images" on storage.objects;
create policy "Admin delete product images"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_aazhi_admin());
