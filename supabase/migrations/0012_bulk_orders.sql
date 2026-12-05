-- Wholesale / bulk orders.
--
-- Rules (client brief):
--   * minimum 10 pieces in total across the order
--   * 50% of the order total is paid online up front (advance)
--   * the remaining 50% is collected in cash on delivery (balance)
--   * same unit prices as retail
--
-- Everything money-related is derived server-side. The client may only ask
-- for order_type = 'wholesale'; the advance / balance amounts are computed by
-- triggers and cannot be edited by the customer afterwards. The 10-piece
-- minimum is enforced in the create-payment-order edge function, because
-- order_items rows are inserted one at a time and a row-level trigger cannot
-- know when the order is "complete".

alter table public.orders
  add column if not exists order_type text not null default 'retail'
    check (order_type in ('retail', 'wholesale')),
  add column if not exists advance_amount numeric(10, 2),
  add column if not exists balance_amount numeric(10, 2) not null default 0,
  add column if not exists business_name text,
  add column if not exists gstin text,
  add column if not exists phone text;

create index if not exists orders_order_type_idx on public.orders (order_type);

-- Recompute totals (supersedes 0011) and, for wholesale orders, the split
-- between the advance charged online and the balance due on delivery.
create or replace function public.recompute_order_totals()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_order_id uuid;
  new_subtotal numeric;
  new_shipping numeric;
  new_total numeric;
  target_type text;
begin
  target_order_id := coalesce(new.order_id, old.order_id);

  select coalesce(sum(unit_price * quantity), 0) into new_subtotal
  from public.order_items
  where order_id = target_order_id;

  new_shipping := case when new_subtotal > 800 then 0 else 99 end;
  new_total := new_subtotal + new_shipping;

  select order_type into target_type from public.orders where id = target_order_id;

  update public.orders
  set subtotal = new_subtotal,
      total = new_total,
      advance_amount = case when target_type = 'wholesale' then round(new_total * 0.5, 2) else null end,
      balance_amount = case when target_type = 'wholesale' then new_total - round(new_total * 0.5, 2) else 0 end
  where id = target_order_id
    and status = 'pending';

  return null;
end;
$$;

-- orders_update_own_pending_payment (0004) lets a customer update their own
-- pending order. Without this guard they could rewrite order_type or the
-- advance / balance figures directly through the API and pay less than 50%.
create or replace function public.protect_bulk_order_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- pg_trigger_depth() > 1 means this UPDATE was issued from inside another
  -- trigger (recompute_order_totals), which is trusted and must be allowed.
  if pg_trigger_depth() = 1 and coalesce(auth.role(), '') <> 'service_role' then
    new.order_type := old.order_type;
    new.advance_amount := old.advance_amount;
    new.balance_amount := old.balance_amount;
  end if;
  return new;
end;
$$;

drop trigger if exists orders_protect_bulk_fields on public.orders;
create trigger orders_protect_bulk_fields
  before update on public.orders
  for each row execute function public.protect_bulk_order_fields();
