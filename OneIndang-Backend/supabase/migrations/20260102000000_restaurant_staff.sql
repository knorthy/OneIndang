-- Restaurants run their own orders and menus. Each restaurant delivers its own food.
-- Staff are tied to one restaurant (restaurant_staff); LGU admins (staff_users) can manage all of them.

alter table public.orders
  add column if not exists customer_name text,
  add column if not exists customer_phone text,
  add column if not exists status_note text check (char_length(status_note) <= 200);

create table if not exists public.restaurant_staff (
  user_id uuid not null references auth.users (id) on delete cascade,
  restaurant_id text not null references public.restaurants (id) on delete cascade,
  primary key (user_id, restaurant_id)
);
alter table public.restaurant_staff enable row level security;
revoke all on public.restaurant_staff from anon, authenticated;
grant select on public.restaurant_staff to authenticated;
create policy "restaurant_staff: read own or admin" on public.restaurant_staff for select
  using (user_id = auth.uid() or public.is_staff());

-- True for LGU admins and for staff of that restaurant.
create or replace function public.can_manage(p_restaurant_id text)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_staff() or exists (
    select 1 from public.restaurant_staff where user_id = auth.uid() and restaurant_id = p_restaurant_id
  );
$$;

-- Restaurant staff read the orders of their own restaurant (customers still read only their own).
drop policy if exists "orders: read own or staff" on public.orders;
create policy "orders: read own or restaurant staff" on public.orders for select
  using (user_id = auth.uid() or public.can_manage(restaurant_id));
drop policy if exists "order items: read own or staff" on public.order_items;
create policy "order items: read own or restaurant staff" on public.order_items for select
  using (exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = auth.uid() or public.can_manage(o.restaurant_id))
  ));

-- ----------------------------------------------------------------- place_order
-- Same as before, plus a snapshot of the customer's name and phone for the restaurant.
create or replace function public.place_order(
  p_restaurant_id text,
  p_items jsonb,
  p_address text,
  p_payment text,
  p_note text,
  p_idempotency_key text
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_rest public.restaurants%rowtype;
  v_order_id uuid;
  v_subtotal numeric(10,2);
  v_lines int;
  v_wanted int;
  v_too_many boolean;
  v_name text;
  v_phone text;
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if p_idempotency_key is null or char_length(p_idempotency_key) not between 8 and 100 then
    raise exception 'invalid_request';
  end if;

  -- Same key as an earlier call: hand back that order.
  select id into v_order_id from public.orders where user_id = v_uid and idempotency_key = p_idempotency_key;
  if found then return public.order_json(v_order_id); end if;

  if p_payment is distinct from 'Cash' then raise exception 'payment_unavailable'; end if;
  if p_address is null or char_length(btrim(p_address)) not between 3 and 300 then raise exception 'invalid_address'; end if;

  if (select count(*) from public.orders where user_id = v_uid and order_date > now() - interval '1 hour') >= 10 then
    raise exception 'too_many_orders';
  end if;

  select * into v_rest from public.restaurants where id = p_restaurant_id and is_open;
  if not found then raise exception 'restaurant_unavailable'; end if;

  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'invalid_items';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_items) e
    where jsonb_typeof(e) <> 'object'
       or jsonb_typeof(e->'id') <> 'string'
       or jsonb_typeof(e->'qty') <> 'number'
       or (e->>'qty') !~ '^[0-9]{1,2}$'
  ) then raise exception 'invalid_items'; end if;

  -- Merge repeated ids, price each line from menu_items, and make sure every id was found.
  with lines as (
    select m.price, sum((e->>'qty')::int)::int as qty
    from jsonb_array_elements(p_items) e
    join public.menu_items m
      on m.restaurant_id = p_restaurant_id and m.id = e->>'id' and m.available
    group by m.id, m.price
  )
  select count(*), coalesce(sum(price * qty), 0), coalesce(bool_or(qty < 1 or qty > 50), false)
    into v_lines, v_subtotal, v_too_many from lines;
  select count(distinct e->>'id') into v_wanted from jsonb_array_elements(p_items) e;
  if v_lines <> v_wanted or v_too_many then raise exception 'invalid_items'; end if;

  -- The restaurant delivers, so it needs to know who and how to reach them.
  select full_name, phone into v_name, v_phone from public.profiles where id = v_uid;

  begin
    insert into public.orders (user_id, restaurant_id, restaurant_name, subtotal, delivery_fee, service_fee,
                               customer_name, customer_phone, total_amount, delivery_address, delivery_note, payment_method, idempotency_key)
    values (v_uid, v_rest.id, v_rest.name, v_subtotal, v_rest.delivery_fee, v_rest.service_fee,
            v_name, v_phone, v_subtotal + v_rest.delivery_fee + v_rest.service_fee,
            btrim(p_address), nullif(btrim(coalesce(p_note, '')), ''), p_payment, p_idempotency_key)
    returning id into v_order_id;
  exception when unique_violation then
    -- Two identical requests raced; the other one won.
    select id into v_order_id from public.orders where user_id = v_uid and idempotency_key = p_idempotency_key;
    return public.order_json(v_order_id);
  end;

  insert into public.order_items (order_id, menu_item_id, item_name, item_price, quantity)
  select v_order_id, m.id, m.name, m.price, sum((e->>'qty')::int)::int
  from jsonb_array_elements(p_items) e
  join public.menu_items m
    on m.restaurant_id = p_restaurant_id and m.id = e->>'id' and m.available
  group by m.id, m.name, m.price;

  return public.order_json(v_order_id);
end;
$$;

-- ------------------------------------------------------------ order status
-- Staff move an order forward, or cancel it with a reason the customer can read.
-- Allowed: Preparing -> On the way | Delivered | Cancelled;  On the way -> Delivered | Cancelled.
drop function if exists public.set_order_status(uuid, text);
create or replace function public.set_order_status(p_order_id uuid, p_status text, p_note text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders%rowtype;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  -- Same answer for "does not exist" and "not yours", so ids cannot be probed.
  if not found or not public.can_manage(v_order.restaurant_id) then raise exception 'not_found'; end if;
  if p_status not in ('On the way', 'Delivered', 'Cancelled') then raise exception 'invalid_status'; end if;
  if not (
    (v_order.status = 'Preparing' and p_status in ('On the way', 'Delivered', 'Cancelled')) or
    (v_order.status = 'On the way' and p_status in ('Delivered', 'Cancelled'))
  ) then raise exception 'invalid_transition'; end if;
  update public.orders
     set status = p_status, status_note = nullif(btrim(coalesce(p_note, '')), ''), updated_at = now()
   where id = p_order_id;
  return public.order_json(p_order_id);
end;
$$;

-- ------------------------------------------------------------- menu and hours
create or replace function public.my_restaurants()
returns setof public.restaurants language sql stable security definer set search_path = '' as $$
  select r.* from public.restaurants r where public.can_manage(r.id) order by r.name;
$$;

create or replace function public.set_restaurant_open(p_restaurant_id text, p_open boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.can_manage(p_restaurant_id) then raise exception 'not_found'; end if;
  update public.restaurants set is_open = p_open, updated_at = now() where id = p_restaurant_id;
end;
$$;

-- Change a price or mark an item sold out. Orders already placed keep the price they were charged.
create or replace function public.update_menu_item(
  p_restaurant_id text, p_item_id text, p_price numeric default null, p_available boolean default null
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.can_manage(p_restaurant_id) then raise exception 'not_found'; end if;
  if p_price is not null and (p_price < 0 or p_price > 100000) then raise exception 'invalid_price'; end if;
  update public.menu_items
     set price = coalesce(round(p_price, 2), price), available = coalesce(p_available, available)
   where restaurant_id = p_restaurant_id and id = p_item_id;
  if not found then raise exception 'not_found'; end if;
end;
$$;

-- ------------------------------------------------------------ staff onboarding
-- LGU admins give a restaurant owner access by the email they signed up with.
create or replace function public.add_restaurant_staff(p_email text, p_restaurant_id text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid;
begin
  if not public.is_staff() then raise exception 'not_allowed' using errcode = '42501'; end if;
  select id into v_user from auth.users where lower(email) = lower(btrim(p_email));
  if v_user is null then raise exception 'user_not_found'; end if;
  insert into public.restaurant_staff (user_id, restaurant_id) values (v_user, p_restaurant_id) on conflict do nothing;
end;
$$;

create or replace function public.remove_restaurant_staff(p_email text, p_restaurant_id text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'not_allowed' using errcode = '42501'; end if;
  delete from public.restaurant_staff
   where restaurant_id = p_restaurant_id
     and user_id = (select id from auth.users where lower(email) = lower(btrim(p_email)));
end;
$$;

-- ----------------------------------------------------------------- privileges
-- New functions are executable by everyone by default; lock down, then grant what the app needs.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.place_order(text, jsonb, text, text, text, text) to authenticated;
grant execute on function public.cancel_order(uuid) to authenticated;
grant execute on function public.delete_my_account() to authenticated;
grant execute on function public.get_popular_items(text) to anon, authenticated;
grant execute on function public.is_staff() to anon, authenticated;
grant execute on function public.can_manage(text) to anon, authenticated; -- used inside RLS policies
grant execute on function public.set_order_status(uuid, text, text) to authenticated;
grant execute on function public.my_restaurants() to authenticated;
grant execute on function public.set_restaurant_open(text, boolean) to authenticated;
grant execute on function public.update_menu_item(text, text, numeric, boolean) to authenticated;
grant execute on function public.add_restaurant_staff(text, text) to authenticated;
grant execute on function public.remove_restaurant_staff(text, text) to authenticated;
