-- Let admins (profiles.is_admin) read every order and its items, so the
-- owner can open /admin/orders, review bulk orders and print parcel labels.
-- Read-only: admins still cannot edit orders through the API. Customers keep
-- seeing only their own orders (orders_select_own / order_items_select_own).

drop policy if exists "orders_admin_select" on public.orders;
create policy "orders_admin_select"
  on public.orders for select
  using (exists (select 1 from public.profiles where id = auth.uid() and is_admin = true));

drop policy if exists "order_items_admin_select" on public.order_items;
create policy "order_items_admin_select"
  on public.order_items for select
  using (exists (select 1 from public.profiles where id = auth.uid() and is_admin = true));
