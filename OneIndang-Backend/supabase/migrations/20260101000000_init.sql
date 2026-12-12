-- One Indang: database schema, security rules and order logic.
-- Run once on a new Supabase project (SQL Editor, or `supabase db push`).
-- Security model: the app talks to Postgres through Supabase with the signed-in user's token.
-- Row-level security (RLS) decides what each user can read. Nobody can write orders directly;
-- orders are created and changed only through the functions at the bottom.

create extension if not exists pg_trgm;

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "profiles: read own" on public.profiles for select using (auth.uid() = id);
create policy "profiles: update own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles: insert own" on public.profiles for insert with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------------- staff
-- LGU staff and restaurant operators. Add rows by hand in the dashboard:
--   insert into public.staff_users (user_id) values ('<auth user id>');
create table if not exists public.staff_users (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.staff_users enable row level security; -- no policies: only the functions below read it

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff_users where user_id = auth.uid());
$$;

-- ------------------------------------------------------ restaurants and menus
-- Prices live here. The app shows its own copy for display, but the server charges these.
create table if not exists public.restaurants (
  id text primary key,
  name text not null,
  delivery_fee numeric(10,2) not null default 59 check (delivery_fee >= 0),
  service_fee numeric(10,2) not null default 5 check (service_fee >= 0),
  is_open boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.menu_items (
  restaurant_id text not null references public.restaurants (id) on delete cascade,
  id text not null,
  category text not null,
  name text not null,
  price numeric(10,2) not null check (price >= 0),
  available boolean not null default true,
  primary key (restaurant_id, id)
);
create index if not exists menu_items_name_trgm on public.menu_items using gin (name gin_trgm_ops);

alter table public.restaurants enable row level security;
alter table public.menu_items enable row level security;
create policy "restaurants: public read" on public.restaurants for select using (true);
create policy "restaurants: staff write" on public.restaurants for all using (public.is_staff()) with check (public.is_staff());
create policy "menu: public read" on public.menu_items for select using (true);
create policy "menu: staff write" on public.menu_items for all using (public.is_staff()) with check (public.is_staff());

-- ------------------------------------------------------------------- orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  restaurant_id text not null references public.restaurants (id),
  restaurant_name text not null,
  subtotal numeric(10,2) not null check (subtotal >= 0),
  delivery_fee numeric(10,2) not null check (delivery_fee >= 0),
  service_fee numeric(10,2) not null check (service_fee >= 0),
  total_amount numeric(10,2) not null check (total_amount >= 0),
  delivery_address text not null check (char_length(btrim(delivery_address)) between 3 and 300),
  delivery_note text check (char_length(delivery_note) <= 300),
  payment_method text not null check (payment_method in ('Cash')),
  status text not null default 'Preparing' check (status in ('Preparing', 'On the way', 'Delivered', 'Cancelled')),
  idempotency_key text not null check (char_length(idempotency_key) between 8 and 100),
  order_date timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, idempotency_key)
);
create index if not exists orders_user_date_idx on public.orders (user_id, order_date desc);
create index if not exists orders_status_idx on public.orders (status) where status in ('Preparing', 'On the way');

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  menu_item_id text not null,
  item_name text not null,
  item_price numeric(10,2) not null check (item_price >= 0),
  quantity int not null check (quantity between 1 and 50)
);
create index if not exists order_items_order_idx on public.order_items (order_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
create policy "orders: read own or staff" on public.orders for select
  using (user_id = auth.uid() or public.is_staff());
create policy "order items: read own or staff" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_staff())));
-- No insert/update/delete policies on purpose: see the functions below.

-- ------------------------------------------------------------ table privileges
-- Newer Supabase projects need explicit grants; be explicit for every table.
revoke all on public.profiles, public.staff_users, public.restaurants, public.menu_items,
  public.orders, public.order_items from anon, authenticated;
grant select, update, insert on public.profiles to authenticated;
grant select on public.restaurants, public.menu_items to anon, authenticated;
grant insert, update, delete on public.restaurants, public.menu_items to authenticated; -- RLS limits these to staff
grant select on public.orders, public.order_items to authenticated;

-- --------------------------------------------------------------- order logic
-- Returns an order and its items as one JSON object. Internal helper, not callable from the app.
create or replace function public.order_json(p_order_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select to_jsonb(o) || jsonb_build_object(
    'order_items',
    coalesce((select jsonb_agg(to_jsonb(i) order by i.item_name) from public.order_items i where i.order_id = o.id), '[]'::jsonb)
  )
  from public.orders o where o.id = p_order_id;
$$;

-- Places an order. The client sends only item ids and quantities; prices, fees and the total are
-- computed here. Sending the same idempotency key twice returns the first order instead of a second.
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

  begin
    insert into public.orders (user_id, restaurant_id, restaurant_name, subtotal, delivery_fee, service_fee,
                               total_amount, delivery_address, delivery_note, payment_method, idempotency_key)
    values (v_uid, v_rest.id, v_rest.name, v_subtotal, v_rest.delivery_fee, v_rest.service_fee,
            v_subtotal + v_rest.delivery_fee + v_rest.service_fee,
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

-- The owner can cancel while the kitchen has not started.
create or replace function public.cancel_order(p_order_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  update public.orders set status = 'Cancelled', updated_at = now()
  where id = p_order_id and user_id = auth.uid() and status = 'Preparing';
  if not found then raise exception 'cannot_cancel'; end if;
  return public.order_json(p_order_id);
end;
$$;

-- Staff move an order along.
create or replace function public.set_order_status(p_order_id uuid, p_status text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'not_allowed' using errcode = '42501'; end if;
  if p_status not in ('Preparing', 'On the way', 'Delivered', 'Cancelled') then raise exception 'invalid_status'; end if;
  update public.orders set status = p_status, updated_at = now() where id = p_order_id;
  if not found then raise exception 'not_found'; end if;
  return public.order_json(p_order_id);
end;
$$;

-- Most-ordered items for one restaurant: counts only, no personal data, so anyone may call it.
create or replace function public.get_popular_items(p_restaurant_id text)
returns table (menu_item_id text, orders bigint)
language sql stable security definer set search_path = '' as $$
  select i.menu_item_id, sum(i.quantity)::bigint
  from public.order_items i
  join public.orders o on o.id = i.order_id
  where o.restaurant_id = p_restaurant_id and o.status <> 'Cancelled'
  group by i.menu_item_id
  order by 2 desc
  limit 10;
$$;

-- Lets a user delete their own account and everything tied to it (required by the app stores).
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  delete from auth.users where id = auth.uid();
end;
$$;

-- Functions are executable by everyone by default; lock that down.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.place_order(text, jsonb, text, text, text, text) to authenticated;
grant execute on function public.cancel_order(uuid) to authenticated;
grant execute on function public.set_order_status(uuid, text) to authenticated;
grant execute on function public.delete_my_account() to authenticated;
grant execute on function public.get_popular_items(text) to anon, authenticated;
grant execute on function public.is_staff() to anon, authenticated; -- used inside RLS policies

-- --------------------------------------------------------------------- realtime
-- Lets the app show order status changes live. RLS still applies: users only receive their own rows.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.orders;
  end if;
exception when duplicate_object then null;
end $$;
