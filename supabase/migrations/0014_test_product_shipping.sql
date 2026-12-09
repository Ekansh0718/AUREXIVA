-- Shipping exception for the temporary ₹1 payment-test product, so a test
-- order totals exactly ₹1 instead of ₹100. Every other order is unchanged
-- (free above ₹800, otherwise ₹99), and bulk orders keep their 50% split.
--
-- Mirrors PAYMENT_TEST_PRODUCT_SLUG in src/utils/shipping.ts. Delete the
-- product after testing (delete from public.products where slug =
-- 'payment-test-item'); the exception then has nothing to apply to.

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
  only_test_product boolean;
begin
  target_order_id := coalesce(new.order_id, old.order_id);

  select coalesce(sum(unit_price * quantity), 0) into new_subtotal
  from public.order_items
  where order_id = target_order_id;

  -- True when the order has items and every one is the payment-test product.
  select count(*) > 0 and bool_and(p.slug = 'payment-test-item') into only_test_product
  from public.order_items oi
  left join public.products p on p.id = oi.product_id
  where oi.order_id = target_order_id;

  new_shipping := case
    when coalesce(only_test_product, false) then 0
    when new_subtotal > 800 then 0
    else 99
  end;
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
